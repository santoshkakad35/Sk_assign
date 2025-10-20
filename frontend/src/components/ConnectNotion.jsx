import React from "react";

const ConnectNotion = () => {
    const handleConnect = () => {
        // Redirect user to Django authorize URL
        window.location.href = "http://127.0.0.1:8000/api/integrations/notion/authorize/";
    };

    return (
        <div style={{ textAlign: "center", marginTop: "100px" }}>
            <h1>Connect Your Notion Account</h1>
            <button
                onClick={handleConnect}
                style={{
                    padding: "10px 20px",
                    fontSize: "16px",
                    cursor: "pointer",
                    backgroundColor: "#1a73e8",
                    color: "white",
                    border: "none",
                    borderRadius: "5px",
                    marginTop: "20px",
                }}
            >
                Connect Notion
            </button>
        </div>
    );
};

export default ConnectNotion;
