# NetDemo - NATS Messaging Demo with Docker

A demonstration project showcasing distributed messaging using NATS (Neural Autonomic Transport System) with Docker containers. This project spins up a NATS server and multiple worker containers that can send messages to each other.

## 🚀 Project Overview

This demo creates a distributed messaging network where:
- **1 NATS Server** acts as the message broker
- **50 Worker containers** that can receive messages
- **1 Tools container** for sending messages and testing
- Any network member can send messages to any other member

## 📋 Prerequisites

- Docker and Docker Compose installed
- Basic understanding of containers and messaging systems

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Tools         │    │   NATS Server    │    │   Worker-1      │
│   Container     │◄──►│   (Message       │◄──►│   Container     │
│                 │    │    Broker)       │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                              ▲                          
                              │                          
                              ▼                          
                       ┌─────────────────┐               
                       │   Worker-2 to   │               
                       │   Worker-50     │               
                       │   Containers    │               
                       └─────────────────┘               
```

Each worker listens on a unique subject: `direct.{container-hostname}`

## 🛠️ Setup and Installation

### 1. Clone and Navigate
```bash
git clone <your-repo-url>
cd netdemo
```

### 2. Build and Start All Services
```bash
# Start all containers (NATS + 50 workers + tools)
docker-compose up -d --scale worker=50

# Check that all containers are running
docker-compose ps
```

### 3. Verify NATS Server
```bash
# Check NATS server logs
docker-compose logs nats

# Should show: "Server is ready" and "Listening for client connections on 0.0.0.0:4222"
```

## 📡 Messaging Examples

### Basic Message Sending

#### Step 1: Find a Worker's Hostname
```bash
# Get the actual hostname of a specific worker
docker exec netdemo-worker-1 hostname
# Example output: a1b2c3d4e5f6
```

#### Step 2: Send a Message
```bash
# Send a message to the worker using its hostname
docker-compose exec tools node dist/send.js a1b2c3d4e5f6 "Hello from tools!"
```

#### Step 3: Check if Message was Received
```bash
# Check the worker's logs to see the received message
docker logs netdemo-worker-1 --since=1m
# Expected output: [a1b2c3d4e5f6] got message on direct.a1b2c3d4e5f6: Hello from tools!
```

### Advanced Messaging Examples

#### Send to Multiple Workers
```bash
# Get hostnames of first 5 workers
for i in {1..5}; do
  echo -n "worker-$i: "
  docker exec netdemo-worker-$i hostname
done

# Send messages to each
docker-compose exec tools node dist/send.js a1b2c3d4e5f6 "Message to worker 1"
docker-compose exec tools node dist/send.js b2c3d4e5f6a1 "Message to worker 2"
# ... and so on
```

#### Broadcast-style Messaging
```bash
# Send the same message to multiple workers
WORKERS=($(docker-compose ps --services | grep worker))
for worker in "${WORKERS[@]}"; do
  HOSTNAME=$(docker exec $worker hostname)
  docker-compose exec tools node dist/send.js $HOSTNAME "Broadcast message to all!"
done
```

#### Interactive Shell for Testing
```bash
# Access the tools container for interactive testing
docker-compose exec tools sh

# Inside the container, you can send messages directly:
node dist/send.js <target-hostname> "Your message here"
```

## 🔍 Monitoring and Debugging

### View All Container Status
```bash
docker-compose ps
```

### Monitor Real-time Logs
```bash
# Watch logs from all workers
docker-compose logs -f worker

# Watch logs from specific worker
docker logs -f netdemo-worker-5

# Watch NATS server logs
docker-compose logs -f nats
```

### NATS Management Interface
```bash
# Access NATS monitoring (if enabled)
curl http://localhost:8222/varz
```

## 📁 Project Structure

```
netdemo/
├── docker-compose.yml          # Container orchestration
├── app/                        # Application source code
│   ├── Dockerfile             # Container build instructions
│   ├── package.json           # Node.js dependencies
│   ├── tsconfig.json          # TypeScript configuration
│   └── src/
│       ├── main.ts            # Worker application (message receiver)
│       └── send.ts            # Message sender utility
└── README.md                  # This file
```

## 🔧 Technical Details

### Message Flow
1. **Worker Startup**: Each worker connects to NATS and subscribes to `direct.{hostname}`
2. **Message Sending**: Tools container publishes messages to specific subjects
3. **Message Delivery**: NATS routes messages to the appropriate worker
4. **Message Processing**: Worker receives and logs the message

### Container Communication
- All containers communicate through the `netdemo_default` Docker network
- NATS server exposes port 4222 for client connections
- Workers use internal hostnames for identification

### Scaling
```bash
# Scale to different numbers of workers
docker-compose up -d --scale worker=10   # 10 workers
docker-compose up -d --scale worker=100  # 100 workers
```

## 🐛 Troubleshooting

### Common Issues

#### "Container not found" Error
```bash
# Check if container exists
docker-compose ps | grep worker-X

# If missing, scale up or restart
docker-compose up -d --scale worker=50
```

#### "No logs after sending message"
```bash
# Verify you're using the correct hostname
docker exec netdemo-worker-X hostname

# Check NATS connectivity
docker-compose logs nats | grep "Server is ready"
```

#### Connection Issues
```bash
# Restart all services
docker-compose down
docker-compose up -d --scale worker=50
```

## 🚀 Use Cases

This demo is perfect for understanding:
- **Microservices Communication**: How services can communicate in a distributed system
- **Message Broker Patterns**: Publish/Subscribe and Point-to-Point messaging
- **Container Orchestration**: Managing multiple containers with Docker Compose
- **Load Balancing**: Distributing messages across multiple workers
- **System Monitoring**: Observing distributed system behavior

## 🧪 Experiments to Try

1. **Load Testing**: Send 1000 messages and measure delivery times
2. **Failure Simulation**: Stop random workers and see how the system behaves
3. **Message Broadcasting**: Send the same message to all 50 workers
4. **Custom Message Formats**: Send JSON, binary data, or structured messages
5. **Performance Monitoring**: Monitor resource usage across all containers

## 📚 Further Reading

- [NATS Documentation](https://docs.nats.io/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Microservices Patterns](https://microservices.io/patterns/)

---

**Happy Messaging! 🎉**
