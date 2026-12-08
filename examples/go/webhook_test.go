package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"strconv"
	"strings"
	"testing"
	"time"
)

type vector struct{ Secret, T, Body, V1, Header string }

func ler(t *testing.T) (vector, time.Time) {
	t.Helper()
	raw, err := os.ReadFile("../vectors.json")
	if err != nil {
		t.Fatal(err)
	}
	var v vector
	if err := json.Unmarshal(raw, &v); err != nil {
		t.Fatal(err)
	}
	ts, _ := strconv.ParseInt(v.T, 10, 64)
	return v, time.Unix(ts+10, 0)
}

func TestAssinatura(t *testing.T) {
	v, agora := ler(t)
	corpo := []byte(v.Body)
	casos := []struct {
		nome      string
		corpo     []byte
		cabecalho string
		segredo   string
		agora     time.Time
		quer      bool
	}{
		{"referência", corpo, v.Header, v.Secret, agora, true},
		{"duas assinaturas", corpo, "t=" + v.T + ",v1=" + strings.Repeat("0", 64) + ",v1=" + v.V1, v.Secret, agora, true},
		{"corpo alterado", []byte(strings.Replace(v.Body, "1500000", "1", 1)), v.Header, v.Secret, agora, false},
		{"outro segredo", corpo, v.Header, "whsec_outro", agora, false},
		{"aviso velho", corpo, v.Header, v.Secret, agora.Add(301 * time.Second), false},
		{"cabeçalho vazio", corpo, "", v.Secret, agora, false},
		{"sem v1", corpo, "t=" + v.T, v.Secret, agora, false},
	}
	for _, c := range casos {
		if got := assinaturaValida(c.corpo, c.cabecalho, c.segredo, c.agora); got != c.quer {
			t.Errorf("%s: quer %v, veio %v", c.nome, c.quer, got)
		}
	}
}

func TestHandler(t *testing.T) {
	segredo := "whsec_teste"
	corpo := `{"id":"evt-1","eventType":"payment.succeeded","data":{}}`
	assinar := func(b string) string {
		ts := fmt.Sprint(time.Now().Unix())
		return "t=" + ts + ",v1=" + assinarHex(segredo, ts, b)
	}
	vistos := 0
	h := webhook(segredo, func(ev evento) error {
		vistos++
		if ev.ID == "evt-falha" {
			return errors.New("base de dados em baixo")
		}
		return nil
	})
	pedir := func(b, sig string) int {
		rec := httptest.NewRecorder()
		req := httptest.NewRequest(http.MethodPost, "/webhooks/wazapay", strings.NewReader(b))
		req.Header.Set("WazaPay-Signature", sig)
		h(rec, req)
		return rec.Code
	}
	if c := pedir(corpo, assinar(corpo)); c != 200 {
		t.Errorf("válido: %d", c)
	}
	if c := pedir(corpo, "t=1,v1=00"); c != 400 {
		t.Errorf("assinatura errada: %d", c)
	}
	falha := `{"id":"evt-falha","eventType":"payment.succeeded","data":{}}`
	if c := pedir(falha, assinar(falha)); c != 500 {
		t.Errorf("falha do tratamento: %d", c)
	}
	grande := strings.Repeat("x", corpoMaximo+1)
	if c := pedir(grande, assinar(grande)); c != 413 {
		t.Errorf("corpo grande: %d", c)
	}
	if vistos != 2 {
		t.Errorf("tratar chamado %d vezes", vistos)
	}
}
