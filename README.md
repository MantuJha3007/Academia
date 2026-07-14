# 🏫 Welcome to Our School App! (AcademiaTrack)

Imagine this app is like a big digital school building. Let me show you around and explain how everything works, just like I would explain it to my 5-year-old friend! 🎈

---

## 🚪 How Does the "Routing" Work?
Routing is just a fancy word for **"How do I go to different rooms in the app?"**

Think of the `src/app` folder as the **main hallway** of our school. Every folder inside it is a different **room**. The name of the folder is the name on the door! 

- If you go to the front door `http://localhost:3000/`, you are looking at `src/app/page.tsx`. This is the **Front Gate**!
- If you walk to the `login` room `http://localhost:3000/login`, you are looking at `src/app/login/page.tsx`. This is where you show your ID card.
- If you go to the `owner` room `http://localhost:3000/owner`, you are looking at `src/app/owner/page.tsx`. This is the Principal's Office!
- If you go to `http://localhost:3000/student`, you are looking at `src/app/student/page.tsx`. This is the Student's Desk!

*Whenever you see a file named `page.tsx` inside a folder, that is the visible page you see on your screen when you visit that URL!*

---

## 📁 What is in the Files? (The Magic Boxes)

Here is a list of the important folders and what kind of toys (code) are kept inside them:

### 1. The `src/app` Box 🖥️
This box holds all the screens you can see.
- **`page.tsx`**: The main welcome screen.
- **`login/page.tsx`**: The screen where people type their email and password.
- **`owner/page.tsx`**: The dashboard for the big boss (owner) to see money and students.
- **`student/page.tsx`**: The screen for students to see their attendance.
- **`teacher/page.tsx`**: The screen for teachers to see their classes.
- **`api/`**: This is a secret back-room! It doesn't have screens. Instead, it has computers that talk to the database (like checking if a password is correct).

### 2. The `src/components` Box 🧱
Think of components as **Lego pieces**. Instead of building a new button from scratch every time, we build one Lego Button and use it everywhere!
- **`ui/Button.tsx`**: A clickable button Lego piece.
- **`ui/Input.tsx`**: A typing box Lego piece.
- **`ui/Card.tsx`**: A nice little box to put information in.
- **`ui/Sidebar.tsx`**: The menu that sits on the side of the screen.

### 3. The `src/models` Box 🗄️
This is our **Filing Cabinet** where we tell our database (MongoDB) what our papers should look like.
- **`User.ts`**: A rule that says "Every user must have a name, email, and a role (like Student or Teacher)."
- **`Class.ts`**: A rule for what a class looks like.
- **`Fee.ts`**: A rule for money and payments.
- **`Attendance.ts`**: A rule for checking who came to school today.

### 4. The `src/lib` Box 🛠️
This is our **Toolbox**. 
- **`mongoose.ts`**: The special tool we use to connect our app to the MongoDB database (so they can talk to each other).
- **`email.ts`**: The tool we use to send welcome emails to new people.

### 5. `src/auth.ts` 🔐
This is our **Security Guard**. It stands at the door and checks everyone's passwords and OTPs to make sure they are allowed to come inside.

---

## 🚀 How to Start the App!

If you want to turn on the school and play with it:
1. Open your terminal (the black typing screen).
2. Type `npm run dev` and press Enter.
3. Open your web browser and go to `http://localhost:3000`.

Have fun exploring! 🎒✨
