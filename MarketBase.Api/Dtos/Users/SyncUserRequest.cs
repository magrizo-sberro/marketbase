namespace MarketBase.Api.Dtos.Users
{
    // This DTO represents the request body for syncing a user into the API database.
    public class SyncUserRequest
    {
        // User full name value.
        public string FullName { get; set; } = null!;
    }
}
