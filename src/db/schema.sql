CREATE TABLE IF NOT EXISTS users (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    role        VARCHAR(20)  NOT NULL DEFAULT 'attendee'
                CHECK (role IN ('attendee', 'organizer')),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS events (
    id               SERIAL PRIMARY KEY,
    title            VARCHAR(200)   NOT NULL,
    description      TEXT           NOT NULL,
    category         VARCHAR(50)    NOT NULL,
    date             TIMESTAMPTZ    NOT NULL,
    location         VARCHAR(255)   NOT NULL,
    total_seats      INTEGER        NOT NULL CHECK (total_seats > 0),
    available_seats  INTEGER        NOT NULL,
    price            NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    organizer_id     INTEGER        NOT NULL REFERENCES users(id),
    created_at       TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    CONSTRAINT events_available_seats_check
        CHECK (available_seats >= 0 AND available_seats <= total_seats)
);
