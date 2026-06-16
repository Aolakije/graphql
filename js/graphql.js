const GRAPHQL_URL = "https://zone01normandie.org/api/graphql-engine/v1/graphql";

// This is the ONE function all queries go through
// Think of it as the "bridge" between your app and the GraphQL server
async function queryGraphQL(query) {
  const jwt = localStorage.getItem("jwt");

  const response = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${jwt}`,
    },
    body: JSON.stringify({ query }),
  });

  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }

  const data = await response.json();

  if (data.errors) {
    throw new Error(data.errors[0].message);
  }

  return data.data;
}

async function getUser() {
  const query = `{
    user {
      id
      login
    }
  }`;

  const data = await queryGraphQL(query);
  return data.user[0];
}

async function getXP() {
  const query = `{
    transaction(where: { type: { _eq: "xp" } }) {
      amount
      createdAt
      path
      object {
        name
        type
      }
    }
  }`;

  const data = await queryGraphQL(query);
  return data.transaction;
}

async function getAuditRatio() {
  const query = `{
    user {
      auditRatio
      totalUp
      totalDown
    }
  }`;

  const data = await queryGraphQL(query);
  return data.user[0];
}

async function getResults() {
  const query = `{
    result {
      grade
      createdAt
      type
      object {
        name
        type
      }
    }
  }`;

  const data = await queryGraphQL(query);
  return data.result;
}
document.addEventListener("DOMContentLoaded", async () => {
  try {
    const user = await getUser();
    console.log("User:", user);

    const xp = await getXP();
    console.log("XP:", xp);

    const auditRatio = await getAuditRatio();
    console.log("Audit Ratio:", auditRatio);

    const results = await getResults();
    console.log("Results:", results);
  } catch (err) {
    console.error("Error:", err.message);
  }
});
