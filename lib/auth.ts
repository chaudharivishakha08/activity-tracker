import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

import { dbConnect } from "@/lib/dbConnect";
import { UserModel } from "@/lib/models/User";

const nextAuthResult = NextAuth({
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.email) {
        return false;
      }

      await dbConnect();

      await UserModel.findOneAndUpdate(
        { email: user.email.toLowerCase() },
        {
          $set: {
            name: user.name ?? user.email.split("@")[0],
            image: user.image ?? "",
          },
          $setOnInsert: {
            role: "user",
          },
        },
        {
          upsert: true,
          new: true,
        },
      );

      return true;
    },
    async jwt({ token, user }) {
      const email = user?.email ?? token.email;

      if (!email) {
        return token;
      }

      await dbConnect();

      const dbUser = await UserModel.findOne({
        email: email.toLowerCase(),
      }).lean();

      if (dbUser) {
        token.sub = dbUser._id.toString();
        token.role = dbUser.role;
        token.name = dbUser.name;
        token.email = dbUser.email;
        token.picture = dbUser.image || null;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub && token.email) {
        session.user.id = token.sub;
        session.user.role = token.role === "admin" ? "admin" : "user";
        session.user.name = token.name ?? session.user.name ?? "";
        session.user.email = token.email;
        session.user.image =
          typeof token.picture === "string" ? token.picture : null;
      }

      return session;
    },
  },
});

export const { handlers, auth, signIn, signOut } = nextAuthResult;
export const { GET, POST } = handlers;
