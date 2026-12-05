window.CafeApi = {
  async request(path, options = {}) {
    let response;
    try {
      response = await fetch(path, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
      });
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error(
          "We’re having trouble connecting to reservations. Please try again shortly."
        );
      }
      throw error;
    }
    const body = await response.text();
    let payload = {};
    if (body.trim()) {
      try {
        payload = JSON.parse(body);
      } catch {
        if (response.ok) {
          throw new Error("The server returned an invalid response. Please try again.");
        }
      }
    } else if (response.ok) {
      throw new Error("The server returned an empty response. Please try again.");
    }
    if (!response.ok) {
      throw new Error(payload.error || `The request failed (${response.status}). Please try again.`);
    }
    return payload;
  },
  availability(date) {
    return this.request(`/api/availability?date=${encodeURIComponent(date)}`);
  },
  reserve(details) {
    return this.request("/api/reservations", {
      method: "POST",
      body: JSON.stringify(details),
    });
  },
  subscribe(email) {
    return this.request("/api/newsletter", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },
};
