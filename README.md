# Mini Blog UWU

Small front-end project that consumes the DummyJSON posts API and displays a mini blog interface with search and post creation.

## Features

- Fetch and display posts from `https://dummyjson.com/posts`
- Search posts by keyword
- Create a new post from the sidebar form
- Visual UI states for loading, success, empty results, and errors
- Toast notifications for post creation feedback

## Technologies

- HTML5
- CSS3
- JavaScript (vanilla)
- DummyJSON API

## Project Structure

```text
Lab5/
├── index.html
├── css/
│   └── styles.css
└── js/
    └── main.js
```

## How To Run

1. Open `index.html` in your browser.
2. Wait for the initial posts to load.
3. Use the search bar to filter posts.
4. Click `+ Nuevo Post` to open the create-post sidebar.

## API Endpoints Used

- `GET /posts`
- `GET /posts/search?q=<keyword>`
- `POST /posts/add`

Base URL:

```text
https://dummyjson.com
```

## Notes

- This project uses a mock API. Posts created with `POST /posts/add` are returned by the API response, but they are not permanently stored on the server.
- Because of that, a newly created post may appear in the UI during the current session but will not be included if the page is fully reloaded from the API.

## Demostration Video 
https://youtu.be/KBG3rOapAZY

