package setting

import (
	"github.com/gofiber/fiber/v2"
)

func PublicRoute(api fiber.Router) {
	api.Get("/all", All)
}

func ProtectedRoute(api fiber.Router) {
	api.Put("/set", Set)
	api.Post("/toggle-maintenance", ToggleMaintenance)
}
