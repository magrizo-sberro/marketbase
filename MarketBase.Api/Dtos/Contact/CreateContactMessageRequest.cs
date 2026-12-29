namespace MarketBase.Api.Dtos.Contact
{
    // This DTO represents the request body for creating a contact message.
    public class CreateContactMessageRequest
    {
        // Topic selected by the user for routing the message.
        public string Topic { get; set; } = null!;

        // Subject line shown in the contact inbox.
        public string Subject { get; set; } = null!;

        // Message content written by the user.
        public string Message { get; set; } = null!;
    }
}
