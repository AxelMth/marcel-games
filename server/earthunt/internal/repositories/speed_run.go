package repositories

import (
	"context"
	"errors"

	"marcel-games-backend/db"
)

const speedRunGameMode = "SPEED_RUN"

// Le speed-run est la même épreuve à chaque partie : on classe les joueurs sur
// leur meilleur temps, sans tenir compte du numéro de la partie. Le joueur
// lui-même est exclu, sinon ses propres records le feraient reculer.
const speedRunRankQuery = `
SELECT COUNT(DISTINCT "userId")::int AS "count"
FROM "LevelHistory"
WHERE "gameMode" = $1::"GameMode"
  AND "userId" <> $2
  AND (
    "timeSpent" < $3
    OR ("timeSpent" = $3 AND "attempts" < $4)
  )
`

const speedRunPlayersQuery = `
SELECT COUNT(DISTINCT "userId")::int AS "count"
FROM "LevelHistory"
WHERE "gameMode" = $1::"GameMode"
`

// SpeedRunStanding is where a player stands on the speed-run. Rank and BestTime
// are zero for a player who never finished one.
type SpeedRunStanding struct {
	Rank     int `json:"rank"`
	Players  int `json:"players"`
	BestTime int `json:"bestTime"`
}

func queryCount(ctx context.Context, query string, params ...interface{}) (int, error) {
	var rows []rankCount
	if err := db.Client().Prisma.QueryRaw(query, params...).Exec(ctx, &rows); err != nil {
		return 0, err
	}
	if len(rows) == 0 {
		return 0, nil
	}
	return rows[0].Count, nil
}

func countBetterSpeedRunners(ctx context.Context, userID string, timeSpent, attempts int) (int, error) {
	return queryCount(ctx, speedRunRankQuery, speedRunGameMode, userID, timeSpent, attempts)
}

func GetSpeedRunStanding(ctx context.Context, userID string) (SpeedRunStanding, error) {
	players, err := queryCount(ctx, speedRunPlayersQuery, speedRunGameMode)
	if err != nil {
		return SpeedRunStanding{}, err
	}

	best, err := db.Client().LevelHistory.FindFirst(
		db.LevelHistory.UserID.Equals(userID),
		db.LevelHistory.GameMode.Equals(db.GameMode(speedRunGameMode)),
	).OrderBy(
		db.LevelHistory.TimeSpent.Order(db.ASC),
		db.LevelHistory.Attempts.Order(db.ASC),
	).Exec(ctx)
	if errors.Is(err, db.ErrNotFound) {
		return SpeedRunStanding{Players: players}, nil
	}
	if err != nil {
		return SpeedRunStanding{}, err
	}

	better, err := countBetterSpeedRunners(ctx, userID, best.TimeSpent, best.Attempts)
	if err != nil {
		return SpeedRunStanding{}, err
	}
	return SpeedRunStanding{Rank: rankAmong(better), Players: players, BestTime: best.TimeSpent}, nil
}
