package calculator_test

import (
	"errors"
	"testing"

	"github.com/rodrigostreamdevelop-svg/sezzle-calculator/backend/internal/calculator"
	"github.com/shopspring/decimal"
)

func TestCalculate(t *testing.T) {
	tests := []struct {
		name    string
		op      calculator.Operation
		a, b    string
		want    string
		wantErr error
	}{
		{name: "suma simple", op: calculator.Add, a: "2", b: "3", want: "5"},
		{name: "suma sin error de punto flotante", op: calculator.Add, a: "0.1", b: "0.2", want: "0.3"},
		{name: "resta con resultado negativo", op: calculator.Subtract, a: "5", b: "8", want: "-3"},
		{name: "multiplicación de decimales", op: calculator.Multiply, a: "1.5", b: "4", want: "6"},
		{name: "división exacta", op: calculator.Divide, a: "10", b: "4", want: "2.5"},
		{name: "división por cero", op: calculator.Divide, a: "10", b: "0", wantErr: calculator.ErrDivisionByZero},
		{name: "operación desconocida", op: "modulo", a: "1", b: "2", wantErr: calculator.ErrUnknownOperation},
		
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			a := decimal.RequireFromString(tt.a)
			b := decimal.RequireFromString(tt.b)

			got, err := calculator.Calculate(tt.op, a, b)

			if tt.wantErr != nil {
				if !errors.Is(err, tt.wantErr) {
					t.Fatalf("error = %v, se esperaba %v", err, tt.wantErr)
				}
				return
			}
			if err != nil {
				t.Fatalf("error inesperado: %v", err)
			}
			want := decimal.RequireFromString(tt.want)
			if !got.Equal(want) {
				t.Errorf("resultado = %s, se esperaba %s", got, want)
			}
		})
	}
}
