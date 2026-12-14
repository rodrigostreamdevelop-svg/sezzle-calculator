package api_test

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/rodrigostreamdevelop-svg/sezzle-calculator/backend/internal/api"
)

func TestCalculateEndpoint(t *testing.T) {
	tests := []struct {
		name       string
		body       string
		wantStatus int
		wantResult string
		wantError  string
	}{
		{
			name:       "suma válida",
			body:       `{"operation":"add","a":"0.1","b":"0.2"}`,
			wantStatus: http.StatusOK,
			wantResult: "0.3",
		},
		{
			name:       "división válida",
			body:       `{"operation":"divide","a":"10","b":"4"}`,
			wantStatus: http.StatusOK,
			wantResult: "2.5",
		},
		{
			name:       "división por cero",
			body:       `{"operation":"divide","a":"10","b":"0"}`,
			wantStatus: http.StatusBadRequest,
			wantError:  "division by zero is not allowed",
		},
		{
			name:       "operación desconocida",
			body:       `{"operation":"modulo","a":"1","b":"2"}`,
			wantStatus: http.StatusBadRequest,
			wantError:  `unknown operation "modulo"`,
		},
		{
			name:       "número inválido",
			body:       `{"operation":"add","a":"abc","b":"2"}`,
			wantStatus: http.StatusBadRequest,
			wantError:  `field "a" must be a valid number`,
		},
		{
			name:       "falta un número",
			body:       `{"operation":"add","a":"1"}`,
			wantStatus: http.StatusBadRequest,
			wantError:  `field "b" is required`,
		},
		{
			name:       "JSON mal formado",
			body:       `{"operation":`,
			wantStatus: http.StatusBadRequest,
			wantError:  "invalid JSON body",
		},
		{
			name:       "campo desconocido",
			body:       `{"operation":"add","a":"1","b":"2","c":"3"}`,
			wantStatus: http.StatusBadRequest,
			wantError:  "invalid JSON body",
		},
	}

	router := api.NewRouter()

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodPost, "/api/v1/calculate", strings.NewReader(tt.body))
			rec := httptest.NewRecorder()

			router.ServeHTTP(rec, req)

			if rec.Code != tt.wantStatus {
				t.Fatalf("status = %d, se esperaba %d", rec.Code, tt.wantStatus)
			}
			if ct := rec.Header().Get("Content-Type"); ct != "application/json" {
				t.Errorf("Content-Type = %q, se esperaba application/json", ct)
			}

			var body map[string]string
			if err := json.NewDecoder(rec.Body).Decode(&body); err != nil {
				t.Fatalf("la respuesta no es JSON válido: %v", err)
			}
			if tt.wantResult != "" && body["result"] != tt.wantResult {
				t.Errorf("result = %q, se esperaba %q", body["result"], tt.wantResult)
			}
			if tt.wantError != "" && body["error"] != tt.wantError {
				t.Errorf("error = %q, se esperaba %q", body["error"], tt.wantError)
			}
		})
	}
}

func TestCalculateEndpointRejectsGET(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/api/v1/calculate", nil)
	rec := httptest.NewRecorder()

	api.NewRouter().ServeHTTP(rec, req)

	if rec.Code != http.StatusMethodNotAllowed {
		t.Fatalf("status = %d, se esperaba %d", rec.Code, http.StatusMethodNotAllowed)
	}
}
