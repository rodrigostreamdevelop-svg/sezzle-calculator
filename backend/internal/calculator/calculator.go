package calculator

import (
	"errors"

	"github.com/shopspring/decimal"
)

// Operation es el nombre de una operación que la calculadora sabe hacer.
type Operation string

const (
	Add      Operation = "add"
	Subtract Operation = "subtract"
	Multiply Operation = "multiply"
	Divide   Operation = "divide"
)

// Errores conocidos: la API los usará para decidir qué mensaje devolver.
var (
	ErrDivisionByZero   = errors.New("division by zero")
	ErrUnknownOperation = errors.New("unknown operation")
)

// Calculate aplica la operación op a los números a y b.
func Calculate(op Operation, a, b decimal.Decimal) (decimal.Decimal, error) {
	switch op {
	case Add:
		return a.Add(b), nil
	case Subtract:
		return a.Sub(b), nil
	case Multiply:
		return a.Mul(b), nil
	case Divide:
		if b.IsZero() {
			return decimal.Zero, ErrDivisionByZero
		}
		return a.Div(b), nil
	default:
		return decimal.Zero, ErrUnknownOperation
	}
}
