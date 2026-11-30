from flask import Flask, jsonify
import mysql.connector
import os

app=Flask(__name__)

@app.get("/hello")
def hello():
    return jsonify(message="👋 Hello from Flask on MLOps stack")
    

if __name__=="__main__":
    app.run(host="0.0.0.0", port=5000)


