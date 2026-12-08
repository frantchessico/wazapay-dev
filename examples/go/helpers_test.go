package main

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
)

func assinarHex(segredo, t, corpo string) string {
	mac := hmac.New(sha256.New, []byte(segredo))
	mac.Write([]byte(t + "." + corpo))
	return hex.EncodeToString(mac.Sum(nil))
}
