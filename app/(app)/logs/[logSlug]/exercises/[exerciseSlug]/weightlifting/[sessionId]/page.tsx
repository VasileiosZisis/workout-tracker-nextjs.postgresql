import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/back-link";
import { requireUser } from "@/lib/auth";
import { SessionSummary } from "@/features/weightlifting/components/session-summary";
import { formatSessionDate } from "@/features/weightlifting/format";
import { getWeightliftingSessionById } from "@/features/weightlifting/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}): Promise<Metadata> {
  const user = await requireUser();
  const { sessionId } = await params;
  const session = await getWeightliftingSessionById({
    userId: user.id,
    sessionId,
  });

  return {
    title: session
      ? `${session.exercise.title} ${formatSessionDate(session.performedAt)}`
      : "Weightlifting Session",
  };
}

export default async function WeightliftingSessionPage({
  params,
}: {
  params: Promise<{ logSlug: string; exerciseSlug: string; sessionId: string }>;
}) {
  const user = await requireUser();
  const { sessionId, logSlug, exerciseSlug } = await params;
  const session = await getWeightliftingSessionById({
    userId: user.id,
    sessionId,
  });

  if (!session || session.exercise.log.slug !== logSlug || session.exercise.slug !== exerciseSlug) {
    notFound();
  }

  const exercisePath = `/logs/${session.exercise.log.slug}/exercises/${session.exercise.slug}`;

  return (
    <main className="page">
      <BackLink href={exercisePath}>{session.exercise.title} session</BackLink>
      <section className="page-header compact-header">
        <h1>{formatSessionDate(session.performedAt)}</h1>
        <div className="actions">
          <Link
            className="button-secondary"
            href={`${exercisePath}/weightlifting/${session.id}/edit`}
          >
            Edit session
          </Link>
        </div>
      </section>
      <section className="section-block">
        <SessionSummary session={session} />
        {session.workoutEntry && (
          <section className="section-block" aria-labelledby="session-workout-heading">
            <div className="section-heading"><h2 id="session-workout-heading">Workout</h2></div>
            <Link
              className="list-item session-card"
              href={`/logs/${session.exercise.log.slug}/workouts/${session.workoutEntry.slug}`}
            >
              <h2>{session.workoutEntry.name}</h2>
            </Link>
          </section>
        )}
      </section>
    </main>
  );
}
