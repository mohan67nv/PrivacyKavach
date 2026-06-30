import time

from server.rate_limit import ClientRoundRateLimiter


def test_allows_requests_within_the_limit(db):
    limiter = ClientRoundRateLimiter(db)
    for _ in range(3):
        assert limiter.check_and_record("device-1", max_requests=3, window_seconds=60) is True


def test_blocks_requests_once_the_limit_is_reached_within_the_window(db):
    limiter = ClientRoundRateLimiter(db)
    for _ in range(3):
        limiter.check_and_record("device-1", max_requests=3, window_seconds=60)

    assert limiter.check_and_record("device-1", max_requests=3, window_seconds=60) is False


def test_devices_are_rate_limited_independently(db):
    limiter = ClientRoundRateLimiter(db)
    for _ in range(3):
        limiter.check_and_record("device-1", max_requests=3, window_seconds=60)

    assert limiter.check_and_record("device-1", max_requests=3, window_seconds=60) is False
    assert limiter.check_and_record("device-2", max_requests=3, window_seconds=60) is True


def test_requests_outside_the_window_do_not_count_against_the_limit(db):
    limiter = ClientRoundRateLimiter(db)
    for _ in range(3):
        limiter.check_and_record("device-1", max_requests=3, window_seconds=0)
        time.sleep(0.01)  # window_seconds=0 means each prior event is already outside the window

    # every prior event fell outside the (zero-width) window, so this should still be allowed
    assert limiter.check_and_record("device-1", max_requests=3, window_seconds=0) is True


def test_fails_closed_when_the_database_layer_raises(db, monkeypatch):
    limiter = ClientRoundRateLimiter(db)

    def broken_cursor():
        raise RuntimeError("simulated db failure")

    monkeypatch.setattr(db, "cursor", broken_cursor)

    assert limiter.check_and_record("device-1", max_requests=100, window_seconds=60) is False
