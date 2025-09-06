const mongoose = require('mongoose');
const User = require('./models/User');
const Movie = require('./models/Movie');

const seedData = async () => {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/MoviesDB");
    
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Movie.deleteMany({});
    
    console.log('Creating admin user...');
    const admin = await User.create({
      username: 'admin',
      email: 'admin@movies.com',
      password: 'admin123',
      role: 'admin'
    });

    console.log('Creating test user...');
    const user = await User.create({
      username: 'testuser',
      email: 'user@movies.com',
      password: 'user123',
      role: 'user'
    });

    console.log('Creating sample movies...');
    const movies = await Movie.create([
      {
        name: 'The Shawshank Redemption',
        description: 'Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.',
        publish_date: new Date('1994-09-23'),
        genre: 'Drama',
        image: 'https://example.com/shawshank.jpg'
      },
      {
        name: 'The Godfather',
        description: 'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.',
        publish_date: new Date('1972-03-24'),
        genre: 'Crime',
        image: 'https://example.com/godfather.jpg'
      },
      {
        name: 'The Dark Knight',
        description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests.',
        publish_date: new Date('2008-07-18'),
        genre: 'Action',
        image: 'https://example.com/darkknight.jpg'
      },
      {
        name: 'Pulp Fiction',
        description: 'The lives of two mob hitmen, a boxer, a gangster and his wife intertwine in four tales of violence and redemption.',
        publish_date: new Date('1994-10-14'),
        genre: 'Crime',
        image: 'https://example.com/pulpfiction.jpg'
      },
      {
        name: 'Forrest Gump',
        description: 'The presidencies of Kennedy and Johnson, the events of Vietnam, Watergate, and other historical events unfold from the perspective of an Alabama man.',
        publish_date: new Date('1994-07-06'),
        genre: 'Drama',
        image: 'https://example.com/forrestgump.jpg'
      }
    ]);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
