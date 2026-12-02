from django.http import JsonResponse


# JSON error pages so the API never returns HTML or a stack trace.
def json_not_found(request, exception=None):
    return JsonResponse({"detail": "Not found."}, status=404)


def json_server_error(request):
    return JsonResponse({"detail": "Internal server error."}, status=500)
