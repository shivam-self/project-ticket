from django.db.models import Count, Q
from django.db.models.functions import TruncDate
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .llm import classify_ticket
from .models import Ticket
from .serializers import (
    ClassifyRequestSerializer,
    ClassifyResponseSerializer,
    TicketSerializer,
)


class TicketViewSet(viewsets.ModelViewSet):
    queryset = Ticket.objects.all()
    serializer_class = TicketSerializer
    http_method_names = ["get", "post", "patch"]

    def get_queryset(self):
        qs = Ticket.objects.all()

        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category=category)

        priority = self.request.query_params.get("priority")
        if priority:
            qs = qs.filter(priority=priority)

        ticket_status = self.request.query_params.get("status")
        if ticket_status:
            qs = qs.filter(status=ticket_status)

        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
            )

        return qs

    @action(detail=False, methods=["get"], url_path="stats")
    def stats(self, request):
        total = Ticket.objects.count()
        open_tickets = Ticket.objects.filter(status="open").count()

        dates = Ticket.objects.annotate(
            date=TruncDate("created_at")
        ).values("date").distinct().count()

        avg_per_day = round(total / dates, 1) if dates > 0 else 0

        priority_qs = Ticket.objects.values("priority").annotate(
            count=Count("id")
        )
        priority_breakdown = {
            item["priority"]: item["count"] for item in priority_qs
        }
        for key in ["low", "medium", "high", "critical"]:
            priority_breakdown.setdefault(key, 0)

        category_qs = Ticket.objects.values("category").annotate(
            count=Count("id")
        )
        category_breakdown = {
            item["category"]: item["count"] for item in category_qs
        }
        for key in ["billing", "technical", "account", "general"]:
            category_breakdown.setdefault(key, 0)

        return Response({
            "total_tickets": total,
            "open_tickets": open_tickets,
            "avg_tickets_per_day": avg_per_day,
            "priority_breakdown": priority_breakdown,
            "category_breakdown": category_breakdown,
        })

    @action(detail=False, methods=["post"], url_path="classify")
    def classify(self, request):
        serializer = ClassifyRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        description = serializer.validated_data["description"]
        result = classify_ticket(description)

        if result is None:
            return Response(
                {"suggested_category": "general", "suggested_priority": "medium"},
                status=status.HTTP_200_OK,
            )

        return Response(result, status=status.HTTP_200_OK)
