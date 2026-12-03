
,DROP DATABASE IF EXISTS bibliotech;

CREATE DATABASE bibliotech;

USE bibliotech;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100),
    email VARCHAR(150),
    nascimento DATE,
    usuario VARCHAR(200),
    senha VARCHAR(150),
    tipo VARCHAR(100)
);

CREATE TABLE livros (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(500),
    autor VARCHAR(500),
    publicacao VARCHAR(150)
);

CREATE TABLE alunos (
    rm INT PRIMARY KEY,
    nome VARCHAR(200),
    serie VARCHAR(200)
);

CREATE TABLE emprestimos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT,
    livro_id INT,
    data_emprestimo DATE,
    data_devolucao DATE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    FOREIGN KEY (livro_id) REFERENCES livros(id)
);

CREATE TABLE multas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    livro_id INT,
    aluno_rm INT,
    quantidade VARCHAR(100),
    data DATE,
    FOREIGN KEY (livro_id) REFERENCES livros(id),
    FOREIGN KEY (aluno_rm) REFERENCES alunos(rm)
);