def log_operation(operator, action, model_name, object_id, description):
    from .models import OperationLog
    OperationLog.objects.create(
        operator=operator, action=action, model_name=model_name,
        object_id=object_id, description=description,
    )
