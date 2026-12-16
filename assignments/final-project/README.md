# FuelTrack

**Live Application:** [https://fueltrack-2rgd.onrender.com/](https://fueltrack-2rgd.onrender.com/)

**Developer:** Mazin Hashem  
**Course:** CSC336 - Web Development  
**Semester:** Fall 2026  
**Project:** Final Project

## Project Description

FuelTrack is a full-stack nutrition and workout tracking
application designed to help users monitor their daily
nutrition, record workouts, and visualize their progress
over time.

I chose this project because of my interest in fitness,
nutrition, and strength training. I wanted to combine
meal tracking and workout logging into one application
rather than having to use separate platforms for each.

The application uses React for the frontend, Express for
the backend, and MongoDB Atlas for persistent data storage.

## Main Features

### Dashboard

- Daily calorie intake and remaining calories
- Protein, carbohydrate, and fat tracking
- Visual progress toward nutrition goals
- Daily workout summary
- Navigation to the main application features

### Nutrition Tracker

- Manual food entry
- Barcode lookup using the Open Food Facts API
- Camera-based barcode scanning using ZXing
- Automatic nutritional calculations based on portion weight
- Breakfast, lunch, dinner, and snack categories
- Daily food diary
- Previously scanned product selection
- Food entry deletion
- Historical diary navigation

### Workout Tracker

- Database containing 60 exercises
- Muscle group filtering and exercise search
- Multiple sets with individual weights and repetitions
- Automatic training volume calculations
- Previous workout performance
- Ability to copy previously recorded sets
- Personal weight records
- Persistent workout history
- Workout deletion

### Progress and Analytics

- Calorie intake bar charts
- Macronutrient trend line charts
- Exercise-specific weight progression
- Training volume charts
- Daily and weekly data aggregation
- Date range filters
- Interactive chart tooltips
- Clickable chart elements
- Individual exercise detail pages

### Settings

- Custom daily calorie goals
- Custom protein, carbohydrate, and fat goals
- Automatic macro calorie breakdown
- Persistent nutrition settings

## Technologies Used

- HTML
- CSS
- JavaScript
- React
- React Router
- Vite
- Node.js
- Express
- MongoDB Atlas
- Chart.js
- React Chart.js 2
- ZXing Browser
- Open Food Facts API
- Render

## React Requirements

FuelTrack uses multiple custom React components located
in separate files.

Examples include:

- Dashboard.jsx
- MacroBar.jsx
- Nutrition.jsx
- PortionCalculator.jsx
- FoodDiary.jsx
- BarcodeScanner.jsx
- Workout.jsx
- WorkoutSet.jsx
- ExerciseSelector.jsx
- WorkoutHistory.jsx
- Progress.jsx
- NutritionCharts.jsx
- StrengthCharts.jsx
- ExerciseDetail.jsx
- Settings.jsx
- Layout.jsx

Components receive data through props and use callback
function props to communicate with their parent components.

For example, WorkoutSet receives functions for modifying
and removing individual sets. FoodDiary receives a
function for removing food entries. ExerciseSelector
receives a function for updating the selected exercise.

The application uses useEffect to retrieve data from
the Express server when pages load.

## MongoDB Database

The application uses a MongoDB database named fueltrack.

The database contains five collections:

### exercises

Stores exercise names and muscle group categories.
The database is initially populated with 60 exercises
using the seed.js script.

### foodLogs

Stores logged meals, dates, portion weights, and
calculated nutritional information.

### workouts

Stores recorded exercises, dates, arrays of sets,
weights, repetitions, training volume, and maximum weight.

### goals

Stores the application's nutrition goals.

### savedFoods

Stores previously retrieved barcode product information
to reduce repeated external API requests.

The Express server retrieves and modifies MongoDB data
through API routes.

Data remains stored after refreshing the page or
restarting the application.

## Going Deeper

For my final project, I explored three Going Deeper
categories: React Router, More MongoDB, and JavaScript
libraries.

### 1. React Router

I implemented a multi-page single-page application using
React Router.

The application includes separate routes for:

- Dashboard
- Nutrition
- Workout
- Progress
- Settings
- Individual exercise details

The Layout component provides shared navigation and
uses Outlet to display the active page.

Individual exercise pages use URL parameters and
useParams to retrieve specific exercise documents
from MongoDB using their unique IDs.

The exercise detail page also uses useNavigate to
return to the Progress page.

The application includes a custom 404 page for
unrecognized routes. Express supports direct navigation
and browser refreshes through a React catch-all route.

Relevant files:

- client/src/App.jsx
- client/src/Layout.jsx
- client/src/ExerciseDetail.jsx
- client/src/WorkoutHistory.jsx
- client/src/Progress.jsx
- server/server.js

### 2. More MongoDB

Rather than storing all application data in a single
collection, I organized the database into five
collections with different responsibilities.

Workout documents reference exercise documents through
MongoDB ObjectIds and contain arrays of individual sets.

The application uses MongoDB aggregation pipelines
to calculate daily nutritional totals, historical
nutrition trends, exercise progression, and training
volume.

The backend also supports filtering by date, exercise,
and muscle group. Individual exercise documents are
retrieved using findOne.

Unique indexes and upsert operations are used for the
exercise library and saved barcode products.

These features allow the database to support multiple
related parts of the application while maintaining
persistent information.

Relevant files:

- server/server.js
- server/seed.js

### 3. JavaScript Libraries

I integrated Chart.js and ZXing to extend the
application beyond the functionality covered in class.

Chart.js is used to visualize nutrition and strength
training data retrieved from MongoDB.

The application includes multiple types of charts,
including line charts and bar charts. Users can
change the date range, switch between daily and weekly
data, select different exercises, and interact with
chart elements.

ZXing allows users to scan food product barcodes
using their device camera. The recognized barcode
is sent to the Express server, which retrieves
product information through the Open Food Facts API.

The retrieved nutritional values are used to
automatically calculate nutrients based on the
user's selected portion weight.

Relevant files:

- client/src/chartSetup.js
- client/src/NutritionCharts.jsx
- client/src/StrengthCharts.jsx
- client/src/Progress.jsx
- client/src/BarcodeScanner.jsx
- client/src/Nutrition.jsx
- client/src/PortionCalculator.jsx
- server/server.js

## Additional Features

FuelTrack includes a responsive interface designed
for desktop and mobile devices.

The application also includes a web app manifest,
custom icons, and a basic service worker to support
installation as a web application on compatible devices.

An internet connection is required for the main
application functionality and database operations.

## Running Locally

Install the frontend dependencies:

    cd client
    npm install
    npm run build

Install the backend dependencies:

    cd ../server
    npm install

Create a .env file in the server directory containing
a valid MongoDB connection string:

    MONGODB_URI=your_mongodb_connection_string

Populate the exercise database if needed:

    node seed.js

Start the Express server:

    node server.js

The application runs at:

    http://localhost:3000

Alternatively, a different port can be specified
if port 3000 is already in use:

    PORT=3001 node server.js

Database credentials are not included in the
GitHub repository.

## Current Limitations

FuelTrack is currently a shared demonstration
application for CSC336.

Individual user authentication and private accounts
have not yet been implemented. Visitors should only
enter demonstration data because the database is
shared between users.

Barcode lookup depends on the availability and
completeness of Open Food Facts product information.

Camera-based scanning requires a supported browser,
camera permission, and a secure connection such
as HTTPS or localhost.

Future improvements could include individual user
accounts, private fitness logs, custom exercises,
workout templates, and additional nutrition analytics.

## External Resources

- React: https://react.dev/
- React Router: https://reactrouter.com/
- Express: https://expressjs.com/
- MongoDB: https://www.mongodb.com/
- Chart.js: https://www.chartjs.org/
- ZXing Browser: https://github.com/zxing-js/browser
- Open Food Facts: https://world.openfoodfacts.org/
- Render: https://render.com/

Food product information is provided by Open Food Facts.
Nutritional information may vary by product and
preparation method.
