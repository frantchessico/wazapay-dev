package main

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"io"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"
)

// O maior corpo que se aceita ler. Um aviso da WazaPay é pequeno.
const corpoMaximo = 1 << 20 // 1 MiB

// A idade máxima de um aviso, contra repetições de pedidos antigos.
const tolerancia = 5 * time.Minute

type evento struct {
	ID        string          `json:"id"`
	EventType string          `json:"eventType"`
	Data      json.RawMessage `json:"data"`
}

// assinaturaValida confere o cabeçalho `WazaPay-Signature: t=<unix>,v1=<hex>`:
// v1 é o HMAC-SHA256 de "<t>.<corpo cru>", com o segredo whsec_… inteiro.
func assinaturaValida(corpo []byte, cabecalho, segredo string, agora time.Time) bool {
	var t string
	var v1 []string // pode vir mais do que uma assinatura
	for _, parte := range strings.Split(cabecalho, ",") {
		k, v, _ := strings.Cut(strings.TrimSpace(parte), "=")
		switch k {
		case "t":
			t = v
		case "v1":
			v1 = append(v1, v)
		}
	}
	if segredo == "" || t == "" || len(v1) == 0 {
		return false
	}
	ts, err := strconv.ParseInt(t, 10, 64)
	if err != nil {
		return false
	}
	if idade := agora.Sub(time.Unix(ts, 0)); idade > tolerancia || idade < -tolerancia {
		return false
	}
	mac := hmac.New(sha256.New, []byte(segredo))
	mac.Write([]byte(t + "."))
	mac.Write(corpo)
	esperada := hex.EncodeToString(mac.Sum(nil))
	for _, recebida := range v1 {
		if hmac.Equal([]byte(esperada), []byte(recebida)) { // comparação em tempo constante
			return true
		}
	}
	return false
}

// webhook devolve o handler. `tratar` tem de ser idempotente por evento: grave
// o id com uma restrição única (INSERT … ON CONFLICT DO NOTHING) na mesma
// transacção que marca a encomenda, e devolva nil se o id já lá estava.
func webhook(segredo string, tratar func(evento) error) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		// Os bytes, antes de qualquer JSON, e nunca mais do que o limite.
		corpo, err := io.ReadAll(http.MaxBytesReader(w, r.Body, corpoMaximo))
		if err != nil {
			http.Error(w, "corpo demasiado grande", http.StatusRequestEntityTooLarge)
			return
		}
		if !assinaturaValida(corpo, r.Header.Get("WazaPay-Signature"), segredo, time.Now()) {
			// 400, não 500: um 500 faz a WazaPay repetir a entrega.
			http.Error(w, "assinatura inválida", http.StatusBadRequest)
			return
		}
		var ev evento
		if err := json.Unmarshal(corpo, &ev); err != nil || ev.ID == "" {
			http.Error(w, "corpo inesperado", http.StatusBadRequest)
			return
		}
		if err := tratar(ev); err != nil {
			// Falhou do seu lado: responda 500 para a WazaPay voltar a tentar.
			http.Error(w, "tente outra vez", http.StatusInternalServerError)
			return
		}
		w.WriteHeader(http.StatusOK)
	}
}

func main() {
	segredo := os.Getenv("WAZAPAY_WEBHOOK_SECRET")
	http.Handle("/webhooks/wazapay", webhook(segredo, func(ev evento) error {
		if ev.EventType == "payment.succeeded" {
			// confira data.amount e marque paga a encomenda data.metadata.orderId
		}
		return nil
	}))
	servidor := &http.Server{Addr: ":3000", ReadHeaderTimeout: 10 * time.Second}
	if err := servidor.ListenAndServe(); err != nil {
		panic(err)
	}
}
