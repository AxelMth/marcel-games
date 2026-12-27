package handlers

import (
	"fmt"
	"marcel-games-backend/internal/repositories"
	"net/http"

	"github.com/gin-gonic/gin"
)

type GetSpeedRunInfo struct {
	UserID string `form:"userId" binding:"required"`
}

func GetSpeedRunHandler(c *gin.Context) {
	var req GetSpeedRunInfo
	if err := c.ShouldBindQuery(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid query parameters"})
		return
	}

	standing, err := repositories.GetSpeedRunStanding(c.Request.Context(), req.UserID)
	if err != nil {
		fmt.Println("Failed to read the speed-run standing", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read the speed-run standing"})
		return
	}
	c.JSON(http.StatusOK, standing)
}
