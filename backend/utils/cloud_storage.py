import os
import boto3
from botocore.exceptions import ClientError

BUCKET = os.getenv("S3_BUCKET_NAME", "ai-editor-bucket")
AWS_KEY = os.getenv("AWS_ACCESS_KEY_ID", "")
AWS_SECRET = os.getenv("AWS_SECRET_ACCESS_KEY", "")
AWS_REGION = os.getenv("AWS_REGION", "us-east-1")

_s3 = None

def get_s3():
    global _s3
    if _s3 is None:
        _s3 = boto3.client(
            "s3",
            aws_access_key_id=AWS_KEY,
            aws_secret_access_key=AWS_SECRET,
            region_name=AWS_REGION,
        )
    return _s3

def upload_s3(file_path, key):
    """Upload file to S3 and return public URL"""
    try:
        get_s3().upload_file(file_path, BUCKET, key)
        return f"https://{BUCKET}.s3.{AWS_REGION}.amazonaws.com/{key}"
    except ClientError as e:
        print("S3 upload error:", e)
        return None

def download_s3(key, local_path):
    """Download file from S3 to local path"""
    try:
        get_s3().download_file(BUCKET, key, local_path)
        return local_path
    except ClientError as e:
        print("S3 download error:", e)
        return None
