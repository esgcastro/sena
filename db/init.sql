CREATE TABLE IF NOT EXISTS combinations (
    id         SERIAL PRIMARY KEY,
    numbers    INTEGER[]   NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Histórico real de sorteios da Mega-Sena (importado via script)
CREATE TABLE IF NOT EXISTS results (
    id        SERIAL PRIMARY KEY,
    concurso  INTEGER UNIQUE NOT NULL,
    numbers   INTEGER[] NOT NULL,
    drawn_at  DATE NOT NULL
);
