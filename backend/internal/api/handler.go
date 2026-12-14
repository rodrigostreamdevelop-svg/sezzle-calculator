// Package api expone la calculadora a través de HTTP y JSON.
package api

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"

	"github.com/rodrigostreamdevelop-svg/sezzle-calculator/backend/internal/calculator"
	"github.com/shopspring/decimal"
)

// maxBodyBytes limita el tamaño del cuerpo de la petición (1 MB).
const maxBodyBytes = 1 << 20

// calculateRequest es el JSON que esperamos recibir.
// Los números llegan como strings para no perder precisión en el camino.
type calculateRequest struct {
	Operation string `json:"operation"`
	A         string `json:"a"`
	B         string `json:"b"`
}

type calculateResponse struct {
	Result string `json:"result"`
}

type errorResponse struct {
	Error string `json:"error"`
}

// NewRouter crea el enrutador HTTP con todas las rutas de la API.
func NewRouter() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /api/v1/calculate", handleCalculate)
	return mux
}

func handleCalculate(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, maxBodyBytes)

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var req calculateRequest
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}

	a, err := parseNumber("a", req.A)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	b, err := parseNumber("b", req.B)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	result, err := calculator.Calculate(calculator.Operation(req.Operation), a, b)
	switch {
	case errors.Is(err, calculator.ErrDivisionByZero):
		writeError(w, http.StatusBadRequest, "division by zero is not allowed")
		return
	case errors.Is(err, calculator.ErrUnknownOperation):
		writeError(w, http.StatusBadRequest, fmt.Sprintf("unknown operation %q", req.Operation))
		return
	case err != nil:
		writeError(w, http.StatusInternalServerError, "internal error")
		return
	}

	writeJSON(w, http.StatusOK, calculateResponse{Result: result.String()})
}

// parseNumber convierte un string en decimal y explica qué campo falló.
func parseNumber(field, value string) (decimal.Decimal, error) {
	if value == "" {
		return decimal.Zero, fmt.Errorf("field %q is required", field)
	}
	n, err := decimal.NewFromString(value)
	if err != nil {
		return decimal.Zero, fmt.Errorf("field %q must be a valid number", field)
	}
	return n, nil
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, errorResponse{Error: message})
}
