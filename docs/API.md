# API Documentation

Base URL: `http://localhost:3001/api` (or your `API_PREFIX`)

## Auth

### POST /auth/register
Body: `{ "email": string, "password": string, "username"?: string }`  
Returns: `{ "accessToken": string, "user": { "id", "email" } }`

### POST /auth/login
Body: `{ "email": string, "password": string }`  
Returns: `{ "accessToken": string, "user": { "id", "email" } }`

## Protected routes (Header: `Authorization: Bearer <token>`)

### GET /users/me
Returns current user.

### GET /profiles/me
Returns current user's profile. Creates one if missing.

### PUT /profiles/me
Body: profile fields (fullNameAr, fullNameEn, bio, specialization, university, city, country, website, linkedinUrl, instagramUrl, behanceUrl, pinterestUrl, avatarUrl, phone, locale, isPublic).

### GET /projects
Returns list of projects for current user.

### GET /projects/:id
Returns one project with images.

### POST /projects
Body: CreateProjectDto (titleAr, titleEn, description, projectType, category, completionDate, location, area, status, designConcept, tags, isPublished).

### PUT /projects/:id
Body: partial UpdateProjectDto.

### DELETE /projects/:id
Deletes project.

### POST /projects/:id/images
Body: `{ "url": string, "thumbnailUrl"?: string, "category"?: string, "caption"?: string, "isCover"?: boolean }`.

### PUT /projects/:id/images/reorder
Body: `{ "imageIds": string[] }`.

### DELETE /projects/:id/images/:imageId
Removes image.

## Public (no auth)

### GET /public/portfolio/:username
Returns portfolio data: `{ username, profile, projects }` for public display. Returns `{ error }` if not found or private.
