import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getPrismaClient } from "@/lib/prisma";
import UserDashboard from "./UserDashboard";

export const runtime = "nodejs";

export default async function UserDashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth");
  }

  const savedJourneys = await getPrismaClient().itinerary.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      groupType: true,
      createdAt: true,
      details: true,
    },
  });

  return (
    <UserDashboard
      user={{
        name: user.name,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
      }}
      journeys={savedJourneys.map((journey) => {
        const details =
          typeof journey.details === "object" && journey.details !== null
            ? journey.details
            : {};
        const itinerary =
          "itinerary" in details &&
          typeof details.itinerary === "object" &&
          details.itinerary !== null
            ? details.itinerary
            : {};
        const preferences =
          "preferences" in details &&
          typeof details.preferences === "object" &&
          details.preferences !== null
            ? details.preferences
            : {};
        const journeyVibe =
          "journeyVibeAndFeedback" in preferences &&
          typeof preferences.journeyVibeAndFeedback === "object" &&
          preferences.journeyVibeAndFeedback !== null
            ? preferences.journeyVibeAndFeedback
            : {};
        const route =
          "routeAndWaypointControl" in preferences &&
          typeof preferences.routeAndWaypointControl === "object" &&
          preferences.routeAndWaypointControl !== null
            ? preferences.routeAndWaypointControl
            : {};
        const routeStops = [
          "startingPoint" in route && typeof route.startingPoint === "string"
            ? route.startingPoint
            : "",
          "waypoints" in route && Array.isArray(route.waypoints)
            ? route.waypoints.filter((waypoint): waypoint is string => typeof waypoint === "string")
            : [],
          "finalDestination" in route && typeof route.finalDestination === "string"
            ? route.finalDestination
            : "",
        ]
          .flat()
          .filter(Boolean);
        const days =
          "days" in itinerary && Array.isArray(itinerary.days)
            ? itinerary.days.flatMap((day, index) => {
                if (typeof day !== "object" || day === null) {
                  return [];
                }
                const title = "title" in day && typeof day.title === "string" ? day.title : "";
                const activities =
                  "activities" in day && Array.isArray(day.activities)
                    ? day.activities.filter((activity): activity is string => typeof activity === "string")
                    : [];
                const dayNumber =
                  "day" in day && typeof day.day === "number" ? day.day : index + 1;
                return [{ day: dayNumber, title, activities }];
              })
            : [];

        return {
          id: journey.id,
          title: journey.title,
          groupType: journey.groupType,
          createdAt: journey.createdAt.toISOString(),
          summary:
            "summary" in itinerary && typeof itinerary.summary === "string"
              ? itinerary.summary
              : "",
          duration:
            "duration" in journeyVibe && typeof journeyVibe.duration === "string"
              ? journeyVibe.duration
              : `${days.length} days`,
          route: routeStops.join(" → "),
          days,
        };
      })}
    />
  );
}
