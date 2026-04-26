import { useNavigate } from "react-router-dom";
import { ArrowLeft, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AdminProfile() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 p-6">

      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate("/admin")}
        className="flex items-center gap-2 w-fit"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Admin Profile
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-2">
          <p><strong>Name:</strong> System Administrator</p>
          <p><strong>Email:</strong> admin@hireai.com</p>
          <p><strong>Role:</strong> Super Admin</p>
          <p><strong>Joined:</strong> 01-06-2023</p>
        </CardContent>
      </Card>

    </div>
  );
}
