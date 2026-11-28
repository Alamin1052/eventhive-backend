
import { pool } from "./db";

const createTableQuery = `
    -- =================================
    -- 1. USERS TABLE
    -- =================================

    CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'attendee'
            CHECK (role IN ('attendee', 'organizer')),
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );


    -- =================================
    -- 2. EVENTS TABLE
    -- =================================

    CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(100) NOT NULL,
        date TIMESTAMP NOT NULL,
        location VARCHAR(255) NOT NULL,
        total_seats INT NOT NULL CHECK (total_seats > 0),
        available_seats INT NOT NULL
            CHECK (
                available_seats >= 0
                AND available_seats <= total_seats
            ),
        price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
        organizer_id INT NOT NULL
            REFERENCES users(id),
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );


    -- =================================
    -- 3. BOOKINGS TABLE
    -- =================================

    CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        event_id INT NOT NULL
            REFERENCES events(id) ON DELETE CASCADE,
        attendee_id INT NOT NULL
            REFERENCES users(id),
        tickets_booked INT NOT NULL
            CHECK (tickets_booked > 0),
        total_price NUMERIC(10, 2) NOT NULL
            CHECK (total_price >= 0),
        status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
            CHECK (status IN ('confirmed', 'cancelled')),
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );


    -- =================================
    -- 4. UPDATED_AT TRIGGER FUNCTION
    -- =================================

    CREATE OR REPLACE FUNCTION update_updated_at()
    RETURNS TRIGGER AS $$
    BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;


    -- =================================
    -- 5. USERS UPDATED_AT TRIGGER
    -- =================================

    DROP TRIGGER IF EXISTS users_updated_at ON users;

    CREATE TRIGGER users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();


    -- =================================
    -- 6. EVENTS UPDATED_AT TRIGGER
    -- =================================

    DROP TRIGGER IF EXISTS events_updated_at ON events;

    CREATE TRIGGER events_updated_at
    BEFORE UPDATE ON events
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();


    -- =================================
    -- 7. BOOKINGS UPDATED_AT TRIGGER
    -- =================================

    DROP TRIGGER IF EXISTS bookings_updated_at ON bookings;

    CREATE TRIGGER bookings_updated_at
    BEFORE UPDATE ON bookings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();
`;

export const initDatabase = async () => {
    await pool.query(createTableQuery);

    console.log("Database tables initialized successfully!");
};
