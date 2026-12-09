-- Cine Rosa — banco de dados MySQL (rodar no MySQL Workbench)
-- Execute o script inteiro (raio ⚡ ou Ctrl+Shift+Enter).
-- Atenção: apaga e recria o banco "cinerosa" (todos os dados existentes são perdidos).

DROP DATABASE IF EXISTS cinerosa;
CREATE DATABASE cinerosa CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE cinerosa;

CREATE TABLE users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(150) NOT NULL UNIQUE,
  name          VARCHAR(150) NOT NULL,
  role          ENUM('admin','diretor','usuario') NOT NULL,
  password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE sessions (
  token      CHAR(64) NOT NULL PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  expires_at BIGINT NOT NULL,
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE movies (
  seq          INT NOT NULL AUTO_INCREMENT UNIQUE,
  id           VARCHAR(100) NOT NULL PRIMARY KEY,
  title        VARCHAR(200) NOT NULL UNIQUE,
  poster_title VARCHAR(300) NOT NULL,
  genre        VARCHAR(100) NOT NULL,
  duration     INT NOT NULL,
  audio        VARCHAR(50) NOT NULL,
  description  TEXT NOT NULL,
  rating       VARCHAR(5) NOT NULL,
  times        JSON NOT NULL,
  poster_style VARCHAR(50) NOT NULL,
  poster_icon  VARCHAR(10) NOT NULL,
  image        MEDIUMTEXT NULL,
  premiere     VARCHAR(20) NULL,
  active       TINYINT(1) NOT NULL DEFAULT 1,
  CONSTRAINT chk_movies_duration CHECK (duration > 0)
);

CREATE TABLE inventory (
  seq      INT NOT NULL AUTO_INCREMENT UNIQUE,
  id       VARCHAR(100) NOT NULL PRIMARY KEY,
  name     VARCHAR(150) NOT NULL,
  category VARCHAR(100) NOT NULL,
  quantity INT NOT NULL,
  minimum  INT NOT NULL,
  CONSTRAINT chk_inventory_quantity CHECK (quantity >= 0),
  CONSTRAINT chk_inventory_minimum CHECK (minimum >= 0)
);

CREATE TABLE sales (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NULL,
  quantity   INT NOT NULL,
  total      DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_sales_quantity CHECK (quantity > 0),
  CONSTRAINT fk_sales_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE settings (
  `key`   VARCHAR(50) NOT NULL PRIMARY KEY,
  value   VARCHAR(255) NOT NULL
);

-- Dados de exemplo (senhas em LOGINS.md; guardadas com hash scrypt)
INSERT INTO users (email, name, role, password_hash) VALUES
  ('admin@cinerosa.com', 'Ana Administradora', 'admin', '96e73e54989eb381aeb4afdc168cfcac:095051cc0854764c6d6388d28f75c56852f1461217c4a50f26fa0b1a237831ffbc4e52d326adf08674bcb95cd283e042941ca3201911ce6776ac3333f0efefba'),
  ('diretor@cinerosa.com', 'Diego Diretor', 'diretor', '739e88511adccfd09137c13d432962a3:ded8a5d633ccd8354871f29faa89babbd5294b13570b16402534d3a8e913d6da6d98d7ff729bccc4c60ae6e9679f4fcd1aba82c952758e23e2d57fb0c1bde3d8'),
  ('usuario@cinerosa.com', 'Úrsula Usuária', 'usuario', 'a9965111f1e51f5af45a68d8d7c99676:0c848bb5cb7443ec4ac9b084322814fd78a3288a6548f87b212930859319c55957fdd71abfc5e00909893529563b4f53c2455ca98173bba54e7724e1041a7b7e');

INSERT INTO movies (id, title, poster_title, genre, duration, audio, description, rating, times, poster_style, poster_icon, image, premiere, active) VALUES
  ('movie-backrooms', 'Backrooms: Um Não-Lugar', 'BACKROOMS', 'Terror', 110, 'Legendado', 'Uma passagem estranha leva a um labirinto sem fim de salas amarelas, onde nada é o que parece.', '16', '["16:10","18:50","21:30"]', 'poster-last-light', '', 'img/backrooms.jpg', NULL, 1),
  ('movie-spider-man', 'Homem-Aranha: Um Novo Dia', 'HOMEM-\nARANHA', 'Ação', 145, 'Dublado', 'Peter Parker recomeça sozinho em uma Nova York que não se lembra dele, enquanto surge uma nova ameaça.', '12', '["14:00","17:15","20:30"]', 'poster-good-mess', '✳', 'img/homem-aranha.webp', NULL, 1),
  ('movie-doomsday', 'Vingadores: Doutor Destino', 'VINGADORES\nDOUTOR DESTINO', 'Ação', 150, 'Dublado', 'Heróis de diferentes mundos precisam se unir para enfrentar o Doutor Destino.', '12', '["13:30","17:00","20:45"]', 'poster-forest', '✦', 'img/vingadores.jpg', '17/12', 1),
  ('movie-toy-story-5', 'Toy Story 5', 'TOY STORY\n5', 'Animação', 102, 'Dublado', 'Woody, Buzz e Jessie encaram um novo desafio quando a tecnologia passa a disputar a atenção das crianças.', '6', '["13:10","15:30","17:50"]', 'poster-ocean', '★', 'img/toy-story-5.webp', NULL, 1),
  ('movie-mario-galaxy', 'Super Mario Galaxy: O Filme', 'SUPER MARIO\nGALAXY', 'Animação', 98, 'Dublado', 'Mario e Luigi partem para o espaço em uma nova aventura pela galáxia.', '6', '["12:40","14:50","19:10"]', 'poster-starlight', '✪', 'img/mario-galaxy.jpg', NULL, 1);

INSERT INTO inventory (id, name, category, quantity, minimum) VALUES
  ('stock-chocolate', 'Chocolate', 'Doces', 42, 12),
  ('stock-candy', 'Bala sortida', 'Doces', 7, 10),
  ('stock-collector-bucket', 'Balde colecionável', 'Baldes', 8, 5),
  ('stock-classic-bucket', 'Balde clássico', 'Baldes', 23, 8),
  ('stock-soda', 'Refrigerante 500 ml', 'Bebidas', 31, 10),
  ('stock-popcorn', 'Pipoca média', 'Pipoca', 19, 6);

INSERT INTO settings (`key`, value) VALUES ('ticketPrice', '32');
