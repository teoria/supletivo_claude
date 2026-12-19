# Demo da revisão de Terraform.
# ATENÇÃO: este arquivo tem falhas de segurança de propósito. Não aplique.
# Na live: cole no Claude e pergunte "o que tem de errado aqui?".

provider "aws" {
  region = "us-east-1"
}

resource "aws_s3_bucket" "relatorios" {
  bucket = "empresa-relatorios-financeiros"
}

resource "aws_s3_bucket_public_access_block" "relatorios" {
  bucket                  = aws_s3_bucket.relatorios.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

resource "aws_s3_bucket_policy" "relatorios" {
  bucket = aws_s3_bucket.relatorios.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = "*"
      Action    = "s3:GetObject"
      Resource  = "${aws_s3_bucket.relatorios.arn}/*"
    }]
  })
}

resource "aws_security_group" "app" {
  name = "app-sg"

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_db_instance" "principal" {
  identifier          = "app-db"
  engine              = "postgres"
  instance_class      = "db.t3.micro"
  allocated_storage   = 20
  username            = "admin"
  password            = "Senha123!"
  storage_encrypted   = false
  publicly_accessible = true
  skip_final_snapshot = true
}
