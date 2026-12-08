from server.monitoring import complete_round, get_metrics_summary, start_round


def test_start_round_records_a_row_and_returns_its_id(db):
    round_id = start_round(db, round_num=1, participating_clients=5)
    assert isinstance(round_id, int)

    with db.cursor() as cur:
        cur.execute("SELECT round_num, participating_clients, completed_at FROM round_metrics WHERE id = ?", (round_id,))
        row = cur.fetchone()
    assert row["round_num"] == 1
    assert row["participating_clients"] == 5
    assert row["completed_at"] is None


def test_complete_round_updates_the_same_row(db):
    round_id = start_round(db, round_num=1, participating_clients=5)
    complete_round(db, round_id, failed_clients=1, accuracy=0.87)

    with db.cursor() as cur:
        cur.execute("SELECT failed_clients, accuracy, completed_at FROM round_metrics WHERE id = ?", (round_id,))
        row = cur.fetchone()
    assert row["failed_clients"] == 1
    assert row["accuracy"] == 0.87
    assert row["completed_at"] is not None


def test_get_metrics_summary_on_empty_history(db):
    summary = get_metrics_summary(db)
    assert summary == {
        "rounds_tracked": 0,
        "rounds_completed": 0,
        "participation_rate": None,
        "total_failed_clients": 0,
        "accuracy_trend": [],
    }


def test_get_metrics_summary_computes_participation_rate_and_accuracy_trend(db):
    r1 = start_round(db, round_num=1, participating_clients=8)
    complete_round(db, r1, failed_clients=2, accuracy=0.70)

    r2 = start_round(db, round_num=2, participating_clients=9)
    complete_round(db, r2, failed_clients=1, accuracy=0.75)

    r3 = start_round(db, round_num=3, participating_clients=5)  # still in progress, not completed

    summary = get_metrics_summary(db)
    assert summary["rounds_tracked"] == 3
    assert summary["rounds_completed"] == 2
    # total_participating = 8 + 9 = 17, total_failed = 2 + 1 = 3 -> 17 / 20
    assert summary["participation_rate"] == 17 / 20
    assert summary["total_failed_clients"] == 3
    assert summary["accuracy_trend"] == [
        {"round_num": 1, "accuracy": 0.70},
        {"round_num": 2, "accuracy": 0.75},
    ]


def test_get_metrics_summary_respects_recent_rounds_limit(db):
    for i in range(1, 6):
        r = start_round(db, round_num=i, participating_clients=1)
        complete_round(db, r, failed_clients=0, accuracy=0.5 + i * 0.01)

    summary = get_metrics_summary(db, recent_rounds=2)
    assert summary["rounds_tracked"] == 2
    assert [t["round_num"] for t in summary["accuracy_trend"]] == [4, 5]
