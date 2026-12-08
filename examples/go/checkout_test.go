package main

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestCriarCheckout(t *testing.T) {
	var visto map[string]any
	api := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Request-Id", "req-1")
		w.Header().Set("Content-Type", "application/json")
		if r.Header.Get("Authorization") != "Bearer sk_test_exemplo" {
			w.WriteHeader(401)
			_, _ = io.WriteString(w, `{"error":"invalid_api_key","request_id":"req-1"}`)
			return
		}
		if r.Method != "POST" || r.URL.Path != "/ledger/v1/checkouts" || r.Header.Get("Idempotency-Key") != "chave-1" {
			t.Errorf("pedido inesperado: %s %s %q", r.Method, r.URL.Path, r.Header.Get("Idempotency-Key"))
		}
		_ = json.NewDecoder(r.Body).Decode(&visto)
		w.WriteHeader(201)
		_, _ = io.WriteString(w, `{"success":true,"data":{"id":"c1","hostedUrl":"https://exemplo/hosted/checkout/c1","paymentIntentId":"p1","amount":{"amountMinorUnits":1500000,"currency":"MZN"}}}`)
	}))
	defer api.Close()

	c, err := criarCheckout(context.Background(), api.URL, "sk_test_exemplo", "ENC-881", "150.00", "chave-1")
	if err != nil {
		t.Fatal(err)
	}
	if c.HostedURL != "https://exemplo/hosted/checkout/c1" || c.Amount.AmountMinorUnits != 1500000 {
		t.Errorf("resposta mal lida: %+v", c)
	}
	if visto["amount"] != "150.00" || visto["metadata"].(map[string]any)["orderId"] != "ENC-881" {
		t.Errorf("corpo enviado: %v", visto)
	}

	_, err = criarCheckout(context.Background(), api.URL, "sk_test_errada", "ENC-881", "150.00", "chave-1")
	var e *erroAPI
	if !errors.As(err, &e) || e.Status != 401 || e.Code != "invalid_api_key" || e.RequestID != "req-1" {
		t.Errorf("erro mal lido: %v", err)
	}
}
