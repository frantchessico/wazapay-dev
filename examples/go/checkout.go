package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"
)

const apiBase = "https://api-wazapay.savanapoint.com"

// Um cliente com prazo: sem ele, um pedido pode ficar pendurado para sempre.
var cliente = &http.Client{Timeout: 30 * time.Second}

type dinheiro struct {
	AmountMinorUnits int64  `json:"amountMinorUnits"` // 4 casas: 150,00 MZN = 1500000
	Currency         string `json:"currency"`
}

type checkout struct {
	ID              string   `json:"id"`
	HostedURL       string   `json:"hostedUrl"`
	PaymentIntentID string   `json:"paymentIntentId"`
	Amount          dinheiro `json:"amount"`
}

// erroAPI é uma resposta de erro: `Code` é estável, `Message` é para pessoas.
type erroAPI struct {
	Status    int
	Code      string
	Message   string
	RequestID string // envie-o ao apoio
}

func (e *erroAPI) Error() string {
	return fmt.Sprintf("wazapay: %d %s (pedido %s)", e.Status, e.Code, e.RequestID)
}

// criarCheckout cria a página de pagamento de uma encomenda. `chaveIdempotente`
// é sua e única por encomenda (um UUID guardado com ela): repetir o pedido com
// a mesma chave devolve o mesmo checkout em vez de criar outro.
func criarCheckout(ctx context.Context, base, chaveSecreta, orderID, valor, chaveIdempotente string) (*checkout, error) {
	corpo, err := json.Marshal(map[string]any{
		"title":    "Encomenda " + orderID,
		"amount":   valor, // em texto, em meticais: "150.00"
		"metadata": map[string]string{"orderId": orderID},
	})
	if err != nil {
		return nil, err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, base+"/ledger/v1/checkouts", bytes.NewReader(corpo))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+chaveSecreta)
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Idempotency-Key", chaveIdempotente)

	res, err := cliente.Do(req)
	if err != nil {
		// Sem resposta: o checkout PODE ter sido criado. Repita com a MESMA chave.
		return nil, err
	}
	defer res.Body.Close()
	resposta, err := io.ReadAll(io.LimitReader(res.Body, 1<<20))
	if err != nil {
		return nil, err
	}
	if res.StatusCode < 200 || res.StatusCode > 299 {
		var e struct {
			Error   string `json:"error"`
			Message string `json:"message"`
		}
		_ = json.Unmarshal(resposta, &e) // um erro sem JSON fica só com o estado
		return nil, &erroAPI{Status: res.StatusCode, Code: e.Error, Message: e.Message, RequestID: res.Header.Get("X-Request-Id")}
	}
	var ok struct {
		Data checkout `json:"data"`
	}
	if err := json.Unmarshal(resposta, &ok); err != nil {
		return nil, err
	}
	return &ok.Data, nil // mande o cliente para ok.Data.HostedURL
}
