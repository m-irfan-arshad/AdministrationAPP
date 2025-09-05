User Administration Workflow

1. Overview

This system manages users, tenants, locations, applications, application access definitions, and roles.
There are two API layers:

Admin Panel APIs: Internal, restricted to admin users for managing users, roles, applications, and access definitions.

External APIs: Consumed by users with the user role or other external consumers, based on granted access.

Key concepts:

Tenants: Independent entities with multiple locations.

Applications: Independent systems with their own access definitions.

Roles: Collections of application access definitions for reusable permission sets.

Access Definitions: Fine-grained permissions linked to applications.

2. API Categories

2.1 Admin Panel APIs

Restricted to users with role admin.

Provides CRUD operations for:

Users (with complex creation/update flow)

Applications

Application Access Definitions

Roles

2.2 External APIs

Consumed by users with role user.

Operate based on the permissions allocated through roles and/or direct access definitions.

3. CRUD Operations Breakdown

3.1 Users

Create User (Admin Only)

Flow:

Admin provides:

First Name

Middle Name (optional)

Last Name

Email

Admin assigns locations (linked to tenants).

Admin assigns roles (collection of application access definitions).

Admin may assign application access definitions directly (if needed).

User is created → system sends email invitation for password setup.

Inputs:

{
  "firstName": "John",
  "middleName": "A",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "locationIds": ["loc-uuid1", "loc-uuid2"],
  "roleIds": ["role-uuid1", "role-uuid2"],
  "accessDefinitionIds": ["access-uuid1"]
}


Outputs:

{
  "id": "user-uuid",
  "email": "john.doe@example.com",
  "status": "INVITATION_SENT"
}


Processing

Validate input structure and characters:

Names: alphabetic, spaces, hyphens only.

Email: standard RFC 5322 format.

Prevent leading/trailing spaces.

Check for duplication:

Email must be unique (User.email is unique).

Validate relationships:

All provided location IDs must exist and belong to a valid tenant.

Roles must be valid and active.

ApplicationAccessDefinitions must belong to active applications.

Create User:

Generate UUID for user.

Store temporary password or mark as pending password setup.

Send email invitation to set password.

Assign Relationships:

Link user to locations.

Assign roles.

Assign direct application access definitions.

Update User (Admin Only)

Flow:

Admin can modify:

Basic details (name, email)

Locations

Roles

Access Definitions

Inputs:

{
  "firstName": "John",
  "lastName": "Smith",
  "locationIds": ["loc-uuid3"],
  "roleIds": ["role-uuid2"],
  "accessDefinitionIds": []
}


Outputs:

{
  "id": "user-uuid",
  "updatedFields": ["lastName", "locationIds"]
}


3.2 Applications

CRUD APIs for managing applications.

Create Application Input:

{
  "name": "CRM System"
}


Output:

{
  "id": "app-uuid",
  "name": "CRM System"
}


3.3 Application Access Definitions

Linked to a specific application.

Create Access Definition Input:

{
  "applicationId": "app-uuid",
  "name": "VIEW_CUSTOMERS",
  "description": "Can view customer list"
}


Output:

{
  "id": "access-uuid",
  "name": "VIEW_CUSTOMERS"
}


3.4 Roles

Roles are reusable sets of Application Access Definitions.

Create Role Input:

{
  "name": "Customer Manager",
  "roleType": "EXTERNAL",
  "applicationAccessDefinitionIds": ["access-uuid1", "access-uuid2"]
}


Output:

{
  "id": "role-uuid",
  "name": "Customer Manager"
}


4. Entity Relationships

User ↔ Location: Many-to-many

User ↔ Role: Many-to-many

User ↔ ApplicationAccessDefinition: Many-to-many (direct access)

Role ↔ ApplicationAccessDefinition: Many-to-many

Location ↔ Tenant: Many-to-one

Tenant ↔ User: Created by a user

Location ↔ User: Users can belong to multiple locations

5. Interlinked Flow

User Creation Flow

Admin Panel → Create User API →
    Validate email & names →
    Assign Locations (linked to tenants) →
    Assign Roles (linked to application access definitions) →
    (Optional) Direct Access Definitions →
    Send password setup email →
    User Active


Permission Resolution for External APIs

External API Request →
    Check User Active & Role=USER →
    Aggregate Permissions:
        Roles → ApplicationAccessDefinitions
        Direct AccessDefinitions
    Allow / Deny Access


Creation Validations

Admin Creates User
 └─> Validate Input & Duplication
     ├─> Validate Locations → Tenant → Active?
     ├─> Validate Roles → Active?
     └─> Validate Access Definitions → Application Active?
 └─> Create User (pending password)
 └─> Assign Roles & Access
 └─> Send Password Setup Email


6. Data Validation Rules

6.1. Input Character Validations

Name fields: ^[A-Za-zÀ-ÿ' -]+$

Email: RFC 5322 compliant.

Address fields: Allow alphanumeric, commas, periods, hyphens.

ZIP: ^[0-9]{5}(-[0-9]{4})?$

State: Two-letter uppercase abbreviation or full name.

6.2. Duplication Prevention

Users: Unique email constraint.

Tenants: Unique name & tenantKey.

Applications: Unique name.

ApplicationAccessDefinitions: Unique name.

6.3. Logical Validations

Role assignments: A user cannot have both INTERNAL and EXTERNAL role types.

Location access: All assigned locations must belong to the same tenant (if tenant-bound access model is enforced).

Inactive entities: Cannot assign inactive locations, roles, or access definitions.

7. Future Requirements Considerations

Tenant-based Multi-Tenancy: APIs must filter data per tenant.

Role-based Hierarchical Access: Future support for nested roles.

Audit Logging: Track who created/updated users, roles, access.

8. Expected Inputs & Outputs by Module

Module

Input Example

Output Example

Create User

Names, email, locations, roles, access defs

User ID, invitation status

Update User

User ID, updated fields

Updated fields

Create Application

Name

Application ID, status

Create Access Definition

App ID, name, description

Access Definition ID

Create Role

Name, roleType, access definition IDs

Role ID

9. Security & Access Control

Admin APIs: JWT authentication, role=admin required.

External APIs: JWT authentication, permission check via roles + direct access.

Password Management: Invitation email for password setup (no password in API response).

Tech stack & versions

Frontend: React 18, Firebase JS SDK v9+ (modular)

Backend: Node.js 22+, Express 4.x

Auth glue: passport, passport-http-bearer (or passport-custom)

Firebase Admin SDK: firebase-admin

ORM: Prisma

DB: Postgres

Environment variables (backend)

# Port number
PORT=3000

# JWT
# JWT secret key
JWT_SECRET=thisisasamplesecret
# Number of minutes after which an access token expires
JWT_ACCESS_EXPIRATION_MINUTES=30
# Number of days after which a refresh token expires
JWT_REFRESH_EXPIRATION_DAYS=30
# Number of minutes after which a reset password token expires
JWT_RESET_PASSWORD_EXPIRATION_MINUTES=10
# Number of minutes after which a verify email token expires
JWT_VERIFY_EMAIL_EXPIRATION_MINUTES=10

DATABASE_URL="file:./dev.db"

ERD

https://dbdiagram.io/d/Medtel-User-Admin-68b057c4777b52b76c00849e 

Prisma schema

// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

// Looking for ways to speed up your queries, or scale easily with your serverless or edge functions?
// Try Prisma Accelerate: https://pris.ly/cli/accelerate-init

generator client {
  provider = "prisma-client-js"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Application {
  id                String                        @id @default(uuid())
  name              String                        @unique
  isActive          Boolean                       @default(true)
  createdAt         DateTime                      @default(now())
  updatedAt         DateTime                      @updatedAt
  accessDefinitions ApplicationAccessDefinition[] @relation("ApplicationAccessDefinitions")

  @@map("applications")
}

model ApplicationAccessDefinition {
  id            String      @id @default(uuid())
  application   Application @relation("ApplicationAccessDefinitions", fields: [applicationId], references: [id], onDelete: Restrict)
  applicationId String
  name          String      @unique
  description   String?
  isActive      Boolean     @default(true)
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt

  roles Role[] @relation("RoleApplicationAccessDefinitions")
  users User[] @relation("UserApplicationAccessDefinitions")

  @@map("application_access_definitions")
}

model User {
  id         String   @id @default(uuid())
  firstName  String
  middleName String?
  lastName   String
  email      String   @unique
  password   String
  isActive   Boolean  @default(true)
  role       String   @default("user")
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  createdTenants   Tenant[]   @relation("CreatedTenants")
  createdLocations Location[] @relation("CreatedLocations")

  roles                        Role[]                        @relation("UserRoles")
  applicationAccessDefinitions ApplicationAccessDefinition[] @relation("UserApplicationAccessDefinitions")
  locations                    Location[]                    @relation("UserLocations")

  @@map("users")
}

model Tenant {
  id        String   @id @default(uuid())
  name      String   @unique
  tenantKey String   @unique
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  createdBy   User   @relation("CreatedTenants", fields: [createdById], references: [id], onDelete: Restrict)
  createdById String

  locations Location[] @relation("TenantLocations")

  @@map("tenants")
}

model Location {
  id           String   @id @default(uuid())
  tenant       Tenant   @relation("TenantLocations", fields: [tenantId], references: [id], onDelete: Restrict)
  tenantId     String
  name         String
  locationType String
  address      String
  zip          String
  state        String
  isActive     Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  createdBy   User   @relation("CreatedLocations", fields: [createdById], references: [id], onDelete: Restrict)
  createdById String

  users User[] @relation("UserLocations")

  @@map("locations")
}

enum RoleType {
  INTERNAL
  EXTERNAL
}

model Role {
  id                           String                        @id @default(uuid())
  name                         String
  roleType                     RoleType
  createdAt                    DateTime                      @default(now())
  updatedAt                    DateTime                      @updatedAt
  applicationAccessDefinitions ApplicationAccessDefinition[] @relation("RoleApplicationAccessDefinitions")
  users                        User[]                        @relation("UserRoles")

  @@map("roles")
}


Notes: Keep firebaseUid unique so you can find users by Firebase identity. Add application-specific fields here (roles, settings).

Firebase Auth + Express JS and Passport

High-level flow

User signs in on the React app using Firebase Auth (client-side SDK).

React obtains the Firebase ID Token (a JWT) from the Auth SDK.

React sends the ID Token to backend endpoints as Authorization: Bearer <idToken> (or via a POST /auth/session exchange to create a server session cookie / server JWT).

Express + Passport receives the token. Passport strategy verifies token using the Firebase Admin SDK (admin.auth().verifyIdToken(idToken)).

If valid, backend loads or creates a User row in DB using Prisma and attaches it to req.user.

Authenticated routes use passport.authenticate('firebase-bearer', { session: false }) (or a middleware wrapper) to protect endpoints.

Advantages of this approach

Uses Firebase for user-facing authentication flows (email, social providers, MFA optional).

Backend verifies tokens — you control authorization and persist user metadata in your DB.

Clean separation: Firebase handles credentials; backend owns application-level identity and RBAC.

Prisma provides typed DB access and easy migrations.

Initialize Firebase Admin (src/index.js)

const express = require('express');
const passport = require('passport');
const cookieParser = require('cookie-parser');
const admin = require('firebase-admin');

// Initialize firebase admin using service account
if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
  const svc = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  admin.initializeApp({ credential: admin.credential.cert(svc) });
} else {
  admin.initializeApp(); // uses GOOGLE_APPLICATION_CREDENTIALS if set
}

const app = express();
app.use(express.json());
app.use(cookieParser());

// passport setup
require('./auth/passport-firebase');
app.use(passport.initialize());

// routes
app.use('/auth', require('./routes/auth'));
app.use('/users', require('./routes/users'));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('Server listening on', PORT));


Passport strategy (src/auth/passport-firebase.js)

const passport = require('passport');
const BearerStrategy = require('passport-http-bearer').Strategy;
const admin = require('firebase-admin');
const { prisma } = require('../prismaClient');

passport.use('firebase-bearer', new BearerStrategy(async (token, done) => {
  try {
    // Verify the Firebase ID token
    const decoded = await admin.auth().verifyIdToken(token);
    // decoded contains uid, email, name, picture, etc.
    const { uid, email, name, picture } = decoded;

    // Upsert user in DB (create if missing)
    let user = await prisma.user.findUnique({ where: { firebaseUid: uid } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          firebaseUid: uid,
          email: email || null,
          name: name || null,
          picture: picture || null,
          provider: decoded.firebase && decoded.firebase.sign_in_provider
            ? decoded.firebase.sign_in_provider
            : null,
        }
      });
    } else {
      // Optionally update fields
      user = await prisma.user.update({
        where: { firebaseUid: uid },
        data: { email: email || user.email, name: name || user.name, picture: picture || user.picture }
      });
    }

    // Return user for request
    return done(null, user);
  } catch (err) {
    console.error('Firebase token verification failed', err);
    return done(null, false);
  }
}));


Authentication routes (src/routes/auth.js)

const express = require('express');
const passport = require('passport');
const router = express.Router();

// Protected test route: client sends Authorization: Bearer <idToken>
router.get('/profile', passport.authenticate('firebase-bearer', { session: false }), (req, res) => {
  // req.user is the Prisma user object
  res.json({ ok: true, user: req.user });
});

module.exports = router;


You can also create a POST /auth/verify endpoint where the client posts {idToken} and the server returns app user data; this is useful if you prefer to exchange once rather than sending the token in every request.

Frontend (React)

firebase.js

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  // etc
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);


Simple sign-in and sending token to backend (auth.js)

import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from './firebase';

// email/password sign-in
export async function signInEmail(email, password) {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return await result.user.getIdToken(); // returns firebase ID token (JWT)
}

// google sign-in
export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  return await result.user.getIdToken();
}

// call backend protected route
export async function callProfileApi(idToken) {
  const res = await fetch('/api/auth/profile', {
    method: 'GET',
    headers: {
      'Authorization': 'Bearer ' + idToken,
      'Content-Type': 'application/json'
    }
  });
  return res.json();
}


Notes: For local development, you can proxy /api to http://localhost:4000 in package.json ("proxy": "http://localhost:4000").

Sending Email to Newly Created Users (Admin-Initiated)

When administrators create user accounts manually (e.g., via an admin dashboard). In this flow, you want to send an email to the user so they can set their own password securely.

Approach

Firebase Authentication supports generating password reset links programmatically using the Firebase Admin SDK. This link can also be used as an initial password setup link.

Implementation Steps

Admin creates a new user using Firebase Admin:

const admin = require('firebase-admin');

async function createUserAndSendSetupEmail(email, displayName) {
  // 1) Create user in Firebase
  const userRecord = await admin.auth().createUser({
    email,
    displayName,
    emailVerified: false,
    disabled: false,
  });

  // 2) Generate password reset link (acts as password setup link)
  const resetLink = await admin.auth().generatePasswordResetLink(email, {
    url: '<https://yourapp.com/set-password',>
    handleCodeInApp: true,
  });

  // 3) Send email via your transactional email service
  await sendEmail({
    to: email,
    subject: 'Set up your password',
    html: `<p>Hello ${displayName || ''},</p>
           <p>Your account has been created. Click the link below to set your password:</p>
           <a href="${resetLink}">Set Password</a>`
  });

  return userRecord;
}


Implement sendEmail() using a service like Nodemailer, SendGrid, or SES.

After the user sets their password via the link, Firebase manages the new credentials. On first login, your existing backend flow will verify their ID token, create/update the Prisma user record, and grant them access.

Prisma Update

When you create a user in Firebase, also insert them in your Prisma User table with firebaseUid from userRecord.uid:

await prisma.user.create({
  data: {
    firebaseUid: userRecord.uid,
    email: email,
    name: displayName || null,
    provider: 'password',
  }
});


Security Notes for Password Setup Emails

Ensure the password reset link is time-limited (Firebase default is 1 hour).

Always send via a trusted, secure email provider.

Avoid exposing sensitive metadata in the email.

Require email verification as part of onboarding if your compliance policy requires it.