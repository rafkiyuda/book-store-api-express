require('dotenv').config();
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// In-memory data storage
let books = [
  {
    id: 1,
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    genre: "Fiction",
    year: 1925,
    stock: 10
  }
];

// Valid genres as per requirement
const validGenres = ["Fiction", "Non-Fiction", "Technology", "Horror", "History", "Biography", "Science", "Romance"];

// 1. Melihat daftar buku
app.get('/books', (req, res) => {
  res.status(200).json({
    status: 'success',
    data: books
  });
});

// 2. Menambah buku
app.post('/books', (req, res) => {
  const { title, author, genre, year, stock } = req.body;

  // Basic validation for missing attributes
  if (!title || !author || !genre || !year || !stock) {
    return res.status(400).json({
      status: 'fail',
      message: 'Gagal menambah buku. Mohon lengkapi semua atribut buku.'
    });
  }

  // Validation for valid genre
  if (!validGenres.includes(genre)) {
    return res.status(400).json({
      status: 'fail',
      message: `Gagal menambah buku. Genre harus salah satu dari: ${validGenres.join(', ')}.`
    });
  }

  const id = books.length > 0 ? books[books.length - 1].id + 1 : 1;
  const newBook = { id, title, author, genre, year, stock };

  books.push(newBook);

  res.status(201).json({
    status: 'success',
    message: 'Buku berhasil ditambahkan',
    data: {
      bookId: id
    }
  });
});

// 3. Edit buku
app.put('/books/:id', (req, res) => {
  const { id } = req.params;
  const { title, author, genre, year, stock } = req.body;

  const index = books.findIndex((b) => b.id === Number(id));

  if (index === -1) {
    return res.status(404).json({
      status: 'fail',
      message: 'Gagal memperbarui buku. Id tidak ditemukan'
    });
  }

  // Requirement implies updates can be partial or full, but here we update whatever is provided
  books[index] = {
    ...books[index],
    ...(title && { title }),
    ...(author && { author }),
    ...(genre && validGenres.includes(genre) && { genre }),
    ...(year && { year }),
    ...(stock !== undefined && { stock })
  };

  res.status(200).json({
    status: 'success',
    message: 'Buku berhasil diperbarui'
  });
});

// 4. Menghapus buku
app.delete('/books/:id', (req, res) => {
  const { id } = req.params;

  const index = books.findIndex((b) => b.id === Number(id));

  if (index === -1) {
    return res.status(404).json({
      status: 'fail',
      message: 'Buku gagal dihapus. Id tidak ditemukan'
    });
  }

  books.splice(index, 1);

  res.status(200).json({
    status: 'success',
    message: 'Buku berhasil dihapus'
  });
});

// Error handling for non-existent routes
app.use((req, res) => {
  res.status(404).json({
    status: 'fail',
    message: 'Halaman tidak ditemukan'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    status: 'error',
    message: 'Terjadi kesalahan pada server'
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
