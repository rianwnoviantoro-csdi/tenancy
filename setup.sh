#!/bin/bash

# NestJS Multi-Tenant Application Setup Script
# This script helps set up the PostgreSQL database for the application

echo "🏗️  NestJS Multi-Tenant Application Setup"
echo "=========================================="
echo ""

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed or not in PATH"
    echo "📦 Please install PostgreSQL first:"
    echo "   macOS: brew install postgresql"
    echo "   Ubuntu: sudo apt-get install postgresql postgresql-contrib"
    echo "   Windows: Download from https://www.postgresql.org/download/"
    exit 1
fi

echo "✅ PostgreSQL found"

# Check if PostgreSQL is running
if ! pg_isready &> /dev/null; then
    echo "❌ PostgreSQL is not running"
    echo "🚀 Please start PostgreSQL:"
    echo "   macOS: brew services start postgresql"
    echo "   Ubuntu: sudo systemctl start postgresql"
    echo "   Windows: Start PostgreSQL service from Services"
    exit 1
fi

echo "✅ PostgreSQL is running"

# Default values
DEFAULT_USERNAME="postgres"
DEFAULT_DATABASE="tenancy-master"

# Get database configuration
echo ""
echo "📊 Database Configuration"
echo "========================"
read -p "PostgreSQL username [$DEFAULT_USERNAME]: " DB_USERNAME
DB_USERNAME=${DB_USERNAME:-$DEFAULT_USERNAME}

read -s -p "PostgreSQL password: " DB_PASSWORD
echo ""

read -p "Master database name [$DEFAULT_DATABASE]: " DB_NAME
DB_NAME=${DB_NAME:-$DEFAULT_DATABASE}

# Test connection
echo ""
echo "🔌 Testing database connection..."
export PGPASSWORD="$DB_PASSWORD"

if psql -h localhost -U "$DB_USERNAME" -d postgres -c "SELECT 1;" &> /dev/null; then
    echo "✅ Connection successful"
else
    echo "❌ Connection failed. Please check your credentials."
    exit 1
fi

# Create master database
echo ""
echo "🗄️  Creating master database..."
if psql -h localhost -U "$DB_USERNAME" -d postgres -c "CREATE DATABASE $DB_NAME;" 2>/dev/null; then
    echo "✅ Database '$DB_NAME' created successfully"
else
    echo "ℹ️  Database '$DB_NAME' already exists or creation failed"
fi

# Update .env file
echo ""
echo "📝 Updating .env file..."
cat > .env << EOF
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=$DB_USERNAME
DB_PASSWORD=$DB_PASSWORD
DB_NAME=$DB_NAME

# Application Configuration
PORT=3000
NODE_ENV=development

# JWT Configuration (optional for authentication)
JWT_SECRET=your-secret-key-$(date +%s)
JWT_EXPIRES_IN=7d
EOF

echo "✅ .env file updated"

# Install dependencies if needed
echo ""
echo "📦 Installing dependencies..."
if [ -f "yarn.lock" ]; then
    yarn install
    echo "✅ Dependencies installed with yarn"
elif [ -f "package-lock.json" ]; then
    npm install
    echo "✅ Dependencies installed with npm"
else
    echo "⚠️  No lock file found. Please run 'yarn install' or 'npm install'"
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "🚀 Next steps:"
echo "   1. Start the application: yarn start:dev"
echo "   2. Open Swagger docs: http://localhost:3000/api"
echo "   3. Test the API endpoints"
echo ""
echo "🏢 Multi-tenant features:"
echo "   • Each tenant gets its own database"
echo "   • Database-per-tenant isolation"
echo "   • Automatic tenant detection"
echo "   • SOLID design principles"
echo ""
