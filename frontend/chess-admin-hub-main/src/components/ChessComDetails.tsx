import { valueOrNA } from "@/lib/utils";
import { ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ChessComProfile, ChessComCategoryStats, ChessComStatsResponse } from "@/lib/auth";

function formatDate(value: number | null | undefined) {
  if (!value) {
    return "NA";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value * 1000));
}

function countryCode(countryUrl: string | null | undefined) {
  if (!countryUrl) {
    return "NA";
  }

  return countryUrl.split("/").filter(Boolean).pop() || countryUrl;
}

function ProgressCard({ category }: { category: ChessComCategoryStats }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">{category.label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <DetailLine label="Rating" value={category.rating ?? "NA"} />
        <DetailLine label="Games" value={category.games ?? 0} />
        <DetailLine label="Wins" value={category.wins ?? 0} />
        <DetailLine label="Losses" value={category.losses ?? 0} />
        <DetailLine label="Draws" value={category.draws ?? 0} />
        <DetailLine label="Best Rating" value={category.bestRating ?? "NA"} />
      </CardContent>
    </Card>
  );
}

export function DetailLine({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}

export function ChessComProfileCard({ chessProfile, className }: {
  chessProfile: ChessComProfile | null;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Chess.com Profile</CardTitle>
      </CardHeader>
      <CardContent>
        {chessProfile ? (
          <div className="grid gap-5 md:grid-cols-[auto_1fr]">
            {chessProfile.avatar ? (
              <img src={chessProfile.avatar} alt="" className="h-24 w-24 rounded-md object-cover" />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-md bg-secondary text-lg font-semibold">
                {chessProfile.username.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="space-y-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-semibold">
                    {chessProfile.title ? `${chessProfile.title} ${chessProfile.username}` : chessProfile.username}
                  </h2>
                  {chessProfile.url ? (
                    <a
                      href={chessProfile.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-muted-foreground hover:text-primary"
                      aria-label={`Open ${chessProfile.username} on Chess.com`}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  ) : null}
                </div>
                <p className="text-sm text-muted-foreground">{valueOrNA(chessProfile.name)}</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <DetailLine label="Account" value={valueOrNA(chessProfile.status)} />
                <DetailLine label="League" value={valueOrNA(chessProfile.league)} />
                <DetailLine label="Country" value={countryCode(chessProfile.country)} />
                <DetailLine label="Location" value={valueOrNA(chessProfile.location)} />
                <DetailLine label="Followers" value={chessProfile.followers ?? 0} />
                <DetailLine label="Joined" value={formatDate(chessProfile.joinedAt)} />
                <DetailLine label="Last Online" value={formatDate(chessProfile.lastOnlineAt)} />
                <DetailLine label="Streamer" value={chessProfile.streamer ? "Yes" : "No"} />
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No Chess.com profile is linked yet.</p>
        )}
      </CardContent>
    </Card>
  );
}

export function ChessComProgress({ stats, statsLoading }: {
  stats?: ChessComStatsResponse | null;
  statsLoading: boolean;
}) {
  return (
    <>
      <div>
        <h2 className="text-xl font-semibold">Chess.com Progress</h2>
        <p className="mt-1 text-sm text-muted-foreground">Wins, losses, draws, games, and ratings by time control.</p>
      </div>

      {statsLoading ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Loading Chess.com progress...
          </CardContent>
        </Card>
      ) : stats?.categories?.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.categories.map((category) => (
            <ProgressCard key={category.key} category={category} />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Chess.com progress is not available right now.
          </CardContent>
        </Card>
      )}
    </>
  );
}
