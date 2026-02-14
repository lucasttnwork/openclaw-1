# Server API Documentation

## Base URL

Development: `http://localhost:4000`  
Production: `https://your-domain.com` (or your serverless endpoint)

## Authentication

All API endpoints (except `/health`) require authentication via API key.

### Header Format

```
Authorization: Bearer mc_<prefix>_<secret>
X-Agent-Name: agent-name-or-id
```

The API key format is: `mc_<prefix>_<secret>` where:
- `prefix` is the first segment of the squad's API key (stored in `squads.api_key_prefix`)
- `secret` is the full secret portion, which is bcrypt-hashed in the database

The server verifies the secret against the hash stored in `squads.api_key_hash`.

On successful authentication:
- `req.squadId` is set to the squad ID
- `req.agentName` is set from the `X-Agent-Name` header
- RLS context is set via `set_current_squad_id(squadId)`

## Rate Limiting

Rate limits apply per IP address or per squad (if authenticated):

- **Heartbeat**: 10 requests per minute
- **Tasks API**: 30 requests per minute
- **Default**: 60 requests per minute

Rate limit headers are returned:
- `X-RateLimit-Limit`
- `X-RateLimit-Remaining`
- `Retry-After` (when limit exceeded, returns 429)

## Endpoints

### Health Check

**GET** `/health`

Public endpoint to check server status.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-02-14T14:30:00.000Z",
  "environment": "development",
  "uptime": 123.45
}
```

### Heartbeat

**POST** `/api/heartbeat`

Validates API key and returns squad information.

**Response:**
```json
{
  "success": true,
  "squad": {
    "id": "squad_123",
    "name": "Alpha Squad",
    "slug": "alpha-squad",
    "memberCount": 5,
    "taskCount": 42,
    "plan": "pro"
  },
  "agent": {
    "name": "agent-1",
    "timestamp": "2025-02-14T14:30:00.000Z"
  }
}
```

### Tasks

#### List Tasks

**GET** `/api/tasks`

Query parameters:
- `squad_id` (optional if using API key auth - will use authenticated squad)
- `status` (optional) - filter by status
- `assignee_id` (optional) - filter by assignee
- `priority` (optional) - filter by priority (low, normal, high, urgent)
- `limit` (optional, default 50)
- `offset` (optional, default 0)

**Response:**
```json
{
  "success": true,
  "tasks": [
    {
      "id": "task_1",
      "title": "Implement user auth",
      "description": "Add OAuth flow",
      "status": "in_progress",
      "priority": "high",
      "assignees": ["user_1", "user_2"],
      "created_at": "2025-02-14T10:00:00.000Z",
      "updated_at": "2025-02-14T12:00:00.000Z",
      "squad_id": "squad_123"
    }
  ],
  "total": 1,
  "limit": 50,
  "offset": 0
}
```

#### Create Task

**POST** `/api/tasks`

Body:
```json
{
  "title": "string (required)",
  "description": "string (optional)",
  "status": "inbox | assigned | in_progress | review | done | blocked (default: inbox)",
  "priority": "low | normal | high | urgent (default: normal)",
  "assignees": ["user_id1", "user_id2"] (optional, default: [])
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "task": { ...created task... }
}
```

#### Get Task

**GET** `/api/tasks/:id`

**Response:**
```json
{
  "success": true,
  "task": { ...task object... }
}
```

#### Update Task

**PATCH** `/api/tasks/:id`

Body (any of):
```json
{
  "title": "string",
  "description": "string",
  "status": "inbox | assigned | in_progress | review | done | blocked",
  "priority": "low | normal | high | urgent",
  "assignees": ["user_id"]
}
```

**Response:**
```json
{
  "success": true,
  "task": { ...updated task... }
}
```

#### Delete Task

**DELETE** `/api/tasks/:id`

**Response:**
```json
{
  "success": true,
  "message": "Task deleted"
}
```

#### Add Comment

**POST** `/api/tasks/:id/comments`

Body:
```json
{
  "content": "string (required)",
  "metadata": {
    "attachments": [],
    "mentions": []
  } (optional)
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "comment": {
    "id": "comment_1",
    "task_id": "task_1",
    "content": "This is a comment",
    "agent_name": "agent-1",
    "metadata": {},
    "created_at": "2025-02-14T14:00:00.000Z"
  }
}
```

### Squads

#### List Squads

**GET** `/api/squads`

When using API key auth, returns the authenticated squad only.

**Response:**
```json
{
  "success": true,
  "squads": [
    {
      "id": "squad_123",
      "name": "Alpha Squad",
      "slug": "alpha-squad",
      "created_at": "2025-02-14T10:00:00.000Z",
      "plans": "pro"
    }
  ],
  "total": 1
}
```

#### Get Squad Details

**GET** `/api/squads/:id`

Can use squad ID or slug.

**Response:**
```json
{
  "success": true,
  "squad": {
    "id": "squad_123",
    "name": "Alpha Squad",
    "slug": "alpha-squad",
    "created_at": "2025-02-14T10:00:00.000Z",
    "updated_at": "2025-02-14T12:00:00.000Z",
    "plans": "pro",
    "owner_id": "user_1",
    "squad_members": [
      {
        "id": "member_1",
        "user_id": "user_1",
        "role": "admin",
        "joined_at": "2025-02-14T10:00:00.000Z",
        "profiles": {
          "id": "user_1",
          "email": "admin@example.com",
          "full_name": "Admin User",
          "avatar_url": "https://..."
        }
      }
    ]
  }
}
```

#### Create Squad

**POST** `/api/squads`

Body:
```json
{
  "name": "string (required)",
  "slug": "string (required, lowercase, numbers, hyphens only)"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "squad": {
    "id": "squad_new",
    "name": "New Squad",
    "slug": "new-squad",
    "created_at": "2025-02-14T14:00:00.000Z",
    "owner_id": null
  }
}
```

#### Add Member

**POST** `/api/squads/:id/members`

Body:
```json
{
  "user_id": "string (required)",
  "role": "admin | member | viewer (default: member)"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "member": {
    "id": "member_new",
    "squad_id": "squad_123",
    "user_id": "user_2",
    "role": "member",
    "joined_at": "2025-02-14T14:00:00.000Z"
  }
}
```

### Squad Chat

#### Send Chat Message

**POST** `/api/squad-chat`

Body:
```json
{
  "content": "string (required)",
  "metadata": {
    "thread_id": "optional",
    "mentions": ["user_1"]
  } (optional)
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": {
    "id": "msg_1",
    "squad_id": "squad_123",
    "agent_name": "agent-1",
    "content": "Hello team!",
    "metadata": {},
    "created_at": "2025-02-14T14:00:00.000Z"
  }
}
```

### AI Suggestions

#### Generate Suggestions

**POST** `/api/ai/suggestions`

Body:
```json
{
  "type": "task | retrospective | standup (default: task)",
  "context": {
    "tasks": [...],
    "discussion": "string",
    "focus_areas": ["area1", "area2"]
  } (optional)
}
```

**Response:**
```json
{
  "success": true,
  "suggestions": [
    {
      "title": "Review pull requests",
      "priority": "high",
      "description": "Review pending PRs to unblock deployment"
    }
  ],
  "meta": {
    "provider": "anthropic|openai|mock",
    "type": "task",
    "context": {
      "taskCount": 20
    }
  }
}
```

If AI provider is not configured, returns mock suggestions.

## Error Responses

All errors follow this format:

```json
{
  "error": true,
  "message": "Error description"
}
```

Status codes:
- `400` - Bad request (validation error)
- `401` - Unauthorized (missing/invalid API key)
- `404` - Not found
- `429` - Rate limit exceeded
- `500` - Internal server error

## Development Setup

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your Supabase and AI credentials
   ```

3. Start the server:
   ```bash
   pnpm dev
   # or
   pnpm --filter server dev
   ```

4. Test with curl:
   ```bash
   curl -X POST http://localhost:4000/api/heartbeat \
     -H "Authorization: Bearer mc_test_secret123" \
     -H "X-Agent-Name: dev-agent"
   ```

## Production Deployment

This server can be deployed as:

1. **Vercel Serverless Functions**: Rename `server/index.js` to `api/index.js` and deploy as serverless functions.
2. **Railway/Render**: Deploy as a Node.js service.
3. **Docker**: Use the Dockerfile (to be added).

Ensure environment variables are set in your hosting platform.

## Database Schema Requirements

This API expects the following tables in Supabase:

- `squads` (id, name, slug, api_key_prefix, api_key_hash, owner_id, plans, created_at, updated_at)
- `squad_members` (id, squad_id, user_id, role, joined_at)
- `tasks` (id, title, description, status, priority, assignees, squad_id, created_at, updated_at)
- `task_comments` (id, task_id, content, agent_name, metadata, created_at)
- `squad_chat` (id, squad_id, agent_name, content, metadata, created_at)

Also required:
- RLS policies on all tables
- Function `set_current_squad_id(squad_id)` for RLS context

## Frontend Integration

The frontend (apps/dashboard-new) is configured with Vite proxy to forward `/api` requests to `http://localhost:4000`. No need to change API base URL.

CORS is configured to allow `http://localhost:5173` in development.
