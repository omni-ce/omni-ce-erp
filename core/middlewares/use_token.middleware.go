package middlewares

import (
	"encoding/json"
	"strings"

	"react-go/core/dto"
	"react-go/core/function"
	"react-go/core/types"

	user "react-go/core/modules/user/model"

	"github.com/gofiber/fiber/v2"
)

type claimsContextKey string

const ClaimsContextKey claimsContextKey = "claims"

func validateBearerToken(authHeader string) (*function.JwtClaims, string) {
	if authHeader == "" {
		return nil, "Missing authorization header"
	}

	parts := strings.SplitN(authHeader, " ", 2)
	if len(parts) != 2 || !strings.EqualFold(parts[0], "Bearer") {
		return nil, "Invalid authorization format"
	}
	token := parts[1]

	claims, err := function.JwtValidateToken(token)
	if err != nil {
		return nil, "Invalid or expired token"
	}

	return claims, ""
}

func UseToken(c *fiber.Ctx) error {
	rawClaims, errMsg := validateBearerToken(c.Get("Authorization"))
	if errMsg != "" {
		return dto.Unauthorized(c, types.Language{
			Id: "Tidak terautentikasi",
			En: "Unauthorized",
		}, fiber.Map{
			"error": errMsg,
		})
	}
	c.Locals(string(ClaimsContextKey), rawClaims)

	realClaims, _ := c.Locals(string(ClaimsContextKey)).(*function.JwtClaims)
	roleUser := realClaims.Role
	if roleUser == user.UserRoleUser {
		roleSelected := c.Get("x-role-selected")
		if roleSelected != "" {
			var roleSelectedObj types.RoleSelected
			if err := json.Unmarshal([]byte(roleSelected), &roleSelectedObj); err != nil {
				return dto.BadRequest(c, types.Language{
					Id: "Gagal memvalidasi role selected",
					En: "Failed to validate role selected",
				}, nil)
			}
			c.Locals("role_selected", roleSelectedObj)
		}
	}

	return c.Next()
}

func UseQueryToken(c *fiber.Ctx) error {
	token := c.Query("token")
	if token == "" {
		return dto.Unauthorized(c, types.Language{
			Id: "Token tidak ada",
			En: "Missing token",
		}, nil)
	}
	claims, errMsg := validateBearerToken("Bearer " + token)
	if errMsg != "" {
		return dto.Unauthorized(c, types.Language{
			Id: "Token tidak valid atau kadaluarsa",
			En: "Invalid or expired token",
		}, fiber.Map{
			"error": errMsg,
		})
	}
	c.Locals(string(ClaimsContextKey), claims)
	return c.Next()
}
