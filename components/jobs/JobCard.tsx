import { MapPin, Building2, Clock, DollarSign, Bookmark, BookmarkCheck } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MatchScoreBadge } from "@/components/ui/match-score-badge";
import { Job } from "@/types";
import { cn } from "@/lib/utils";

interface JobCardProps {
  job: Job;
  matchScore?: number;
  isSaved?: boolean;
  onSave?: () => void;
  onApply?: () => void;
  onView?: () => void;
}

export function JobCard({ job, matchScore, isSaved, onSave, onApply, onView }: JobCardProps) {
  return (
    <Card className="transition-all hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-semibold text-foreground leading-tight">{job.title}</h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Building2 className="h-4 w-4" />
              <span>{job.company_name}</span>
            </div>
          </div>
          {matchScore !== undefined && (
            <MatchScoreBadge score={matchScore} size="sm" showLabel={false} />
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            <span>{job.location}</span>
          </div>
          <div className="flex items-center gap-1">
            <DollarSign className="h-4 w-4" />
            <span>{job.salary_range}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{job.required_experience}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1">
          {job.required_skills.slice(0, 4).map((skill) => (
            <Badge key={skill} variant="secondary" className="text-xs">
              {skill}
            </Badge>
          ))}
          {job.required_skills.length > 4 && (
            <Badge variant="outline" className="text-xs">
              +{job.required_skills.length - 4} more
            </Badge>
          )}
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2">
          {job.description}
        </p>
      </CardContent>

      <CardFooter className="gap-2 pt-0">
        <Button onClick={onApply} className="flex-1">
          Apply Now
        </Button>
        <Button variant="outline" onClick={onView}>
          View Details
        </Button>
        {onSave && (
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onSave}
            className={cn(isSaved && "text-primary")}
          >
            {isSaved ? <BookmarkCheck className="h-5 w-5" /> : <Bookmark className="h-5 w-5" />}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
