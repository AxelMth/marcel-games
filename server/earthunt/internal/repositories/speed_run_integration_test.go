package repositories

import (
	"testing"
	"time"
)

func TestSpeedRunClasseSurLeMeilleurTemps(t *testing.T) {
	ctx, done := withDB(t)
	defer done()

	jour := time.Date(2026, 8, 26, 10, 0, 0, 0, time.UTC)
	seed(t, ctx, "rapide", speedRunGameMode, 1, 500, 200, jour)
	seed(t, ctx, "rapide", speedRunGameMode, 2, 400, 200, jour)
	seed(t, ctx, "lent", speedRunGameMode, 1, 900, 170, jour)
	seed(t, ctx, "lent", speedRunGameMode, 2, 600, 170, jour)
	// Un niveau classique très court ne doit pas entrer dans le classement.
	seed(t, ctx, "touriste", "WORLD", 1, 3, 1, jour)

	for _, c := range []struct {
		user string
		want SpeedRunStanding
	}{
		{"rapide", SpeedRunStanding{Rank: 1, Players: 2, BestTime: 400}},
		{"lent", SpeedRunStanding{Rank: 2, Players: 2, BestTime: 600}},
		{"touriste", SpeedRunStanding{Rank: 0, Players: 2, BestTime: 0}},
	} {
		got, err := GetSpeedRunStanding(ctx, c.user)
		if err != nil {
			t.Fatalf("GetSpeedRunStanding(%s) : %v", c.user, err)
		}
		if got != c.want {
			t.Errorf("%s : attendu %+v, obtenu %+v", c.user, c.want, got)
		}
	}
}
