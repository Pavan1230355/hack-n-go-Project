const express = require("express");
const Document = require("../models/Document");
const createAiClient = require("../services/aiClient");

const router = express.Router();

const sampleDocuments = [
  {
    title: "MongoDB Performance Optimization",
    content: "Indexing is crucial for database performance. Creating appropriate indexes on frequently queried fields can dramatically reduce query execution time. Consider using compound indexes for queries that filter on multiple fields. Monitor slow queries using the profiler and analyze explain plans to identify missing indexes."
  },
  {
    title: "Introduction to Machine Learning",
    content: "Machine learning is a branch of artificial intelligence that enables systems to learn from data without explicit programming. It uses statistical techniques to give computers the ability to learn patterns and make predictions. Common applications include image recognition, natural language processing, and recommendation systems."
  },
  {
    title: "React Performance Best Practices",
    content: "To optimize React applications, use React.memo for preventing unnecessary re-renders, implement code splitting with lazy loading, virtualize long lists, and avoid inline function definitions in render methods. UseCallback and useMemo hooks help optimize expensive computations and maintain referential equality."
  },
  {
    title: "API Security Fundamentals",
    content: "Secure your APIs by implementing authentication and authorization, using HTTPS for all communications, validating input data, implementing rate limiting to prevent abuse, and keeping dependencies updated. Use API keys, OAuth tokens, or JWT for authentication. Always sanitize user inputs to prevent injection attacks."
  },
  {
    title: "Cloud Deployment Strategies",
    content: "Modern cloud deployment involves containerization with Docker, orchestration using Kubernetes, and implementing CI/CD pipelines. Choose between IaaS, PaaS, and serverless architectures based on your needs. Auto-scaling, load balancing, and monitoring are essential for production deployments."
  },
  {
    title: "Database Indexing Strategies",
    content: "Proper indexing improves query speed significantly. B-tree indexes work well for equality and range queries. Hash indexes are faster for exact matches. Consider index selectivity and cardinality when designing indexes. Too many indexes can slow down write operations, so balance read and write performance."
  },
  {
    title: "Neural Networks Basics",
    content: "Neural networks consist of interconnected layers of nodes that process information. Deep learning uses multiple hidden layers to learn complex patterns. Backpropagation is used to train networks by adjusting weights based on prediction errors. Common architectures include CNNs for images and RNNs for sequential data."
  },
  {
    title: "React State Management",
    content: "Managing state in React can be done using useState for local state, useContext for sharing state, or external libraries like Redux or Zustand for complex applications. Consider lifting state up when multiple components need access, or use a state management library for global application state."
  },
  {
    title: "Microservices Architecture",
    content: "Microservices break applications into smaller, independent services that communicate via APIs. Each service handles a specific business capability and can be deployed independently. Benefits include scalability, flexibility, and fault isolation. Challenges include distributed system complexity and data consistency."
  },
  {
    title: "NoSQL vs SQL Databases",
    content: "SQL databases use structured schemas and are ideal for complex relationships and ACID transactions. NoSQL databases like MongoDB offer flexible schemas and horizontal scalability, making them suitable for unstructured data and high-volume applications. Choose based on data structure, scalability needs, and consistency requirements."
  },
  {
    title: "Supervised Learning Techniques",
    content: "Supervised learning uses labeled data to train models. Classification predicts discrete categories while regression predicts continuous values. Common algorithms include linear regression, decision trees, random forests, and support vector machines. Training data quality directly impacts model performance."
  },
  {
    title: "Frontend Build Optimization",
    content: "Optimize frontend builds by minifying JavaScript and CSS, compressing images, enabling tree shaking to remove unused code, and using content delivery networks for static assets. Bundle splitting and lazy loading reduce initial load time. Implement caching strategies for better performance."
  },
  {
    title: "Container Orchestration",
    content: "Kubernetes automates deployment, scaling, and management of containerized applications. It provides service discovery, load balancing, and self-healing capabilities. Pods are the smallest deployable units, services expose applications, and deployments manage replica sets for high availability."
  },
  {
    title: "Database Sharding",
    content: "Sharding distributes data across multiple servers to handle large datasets and high throughput. Horizontal sharding splits data by rows, while vertical sharding splits by columns. Choose appropriate shard keys to ensure even data distribution and avoid hotspots. MongoDB supports automatic sharding."
  },
  {
    title: "Deep Learning Frameworks",
    content: "TensorFlow and PyTorch are popular deep learning frameworks. TensorFlow offers production-ready deployment tools and TensorBoard for visualization. PyTorch provides dynamic computation graphs and is preferred for research. Both support GPU acceleration and have extensive ecosystems of pre-trained models."
  }
];

router.post("/seed", async (req, res) => {
  try {
    await Document.deleteMany({});
    console.log("Cleared existing documents");

    const docs = await Document.insertMany(sampleDocuments);
    console.log(`Inserted ${docs.length} sample documents`);

    const aiClient = createAiClient(process.env.AI_SERVICE_URL);
    const payload = docs.map((doc) => ({
      id: doc._id.toString(),
      text: `${doc.title}\n${doc.content}`
    }));

    const { embeddings } = await aiClient.indexDocuments(payload);

    const bulkOps = embeddings.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { embedding: item.vector } }
      }
    }));

    await Document.bulkWrite(bulkOps);
    console.log("Generated and saved embeddings for all documents");

    return res.status(200).json({ 
      message: "Database seeded successfully", 
      count: docs.length 
    });
  } catch (error) {
    console.error("Seed error:", error);
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
