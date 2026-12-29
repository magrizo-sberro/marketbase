using System;
using System.Threading.Tasks;
using MarketBase.Api.Dtos.Contact;
using MarketBase.Api.Models.Contact;
using MarketBase.Api.Settings;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace MarketBase.Api.Services
{
    /*
     * This service persists contact messages submitted by authenticated users.
     * It stores the message along with user identity and a UTC timestamp.
     */
    public class ContactMessagesService
    {
        private const int MaxTopicLength = 50;
        private const int MaxSubjectLength = 100;
        private const int MaxMessageLength = 2000;

        private readonly IMongoCollection<ContactMessageModel> _messages;

        public ContactMessagesService(IMongoDatabase database, IOptions<MongoSettings> mongoOptions)
        {
            var settings = mongoOptions.Value;
            _messages = database.GetCollection<ContactMessageModel>(settings.ContactMessagesCollectionName);
        }

        /*
         * This function creates and stores a new contact message.
         * It validates the incoming fields and normalizes whitespace.
         */
        public async Task CreateMessageAsync(string userId, string email, CreateContactMessageRequest request)
        {
            if (string.IsNullOrWhiteSpace(userId))
            {
                throw new ArgumentException("לא ניתן לזהות את המשתמש.");
            }

            if (string.IsNullOrWhiteSpace(email))
            {
                throw new ArgumentException("לא ניתן לזהות את כתובת האימייל של המשתמש.");
            }

            if (request == null)
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            var topic = (request.Topic ?? string.Empty).Trim();
            var subject = (request.Subject ?? string.Empty).Trim();
            var messageText = (request.Message ?? string.Empty).Trim();

            if (string.IsNullOrWhiteSpace(topic))
            {
                throw new ArgumentException("חובה לבחור נושא.");
            }

            if (topic.Length > MaxTopicLength)
            {
                throw new ArgumentException($"אורך הנושא לא יכול לעלות על {MaxTopicLength} תווים.");
            }

            if (string.IsNullOrWhiteSpace(subject))
            {
                throw new ArgumentException("חובה להזין כותרת.");
            }

            if (subject.Length > MaxSubjectLength)
            {
                throw new ArgumentException($"אורך הכותרת לא יכול לעלות על {MaxSubjectLength} תווים.");
            }

            if (string.IsNullOrWhiteSpace(messageText))
            {
                throw new ArgumentException("חובה להזין הודעה.");
            }

            if (messageText.Length > MaxMessageLength)
            {
                throw new ArgumentException($"אורך ההודעה לא יכול לעלות על {MaxMessageLength} תווים.");
            }

            var message = new ContactMessageModel
            {
                UserId = userId,
                UserEmail = email,
                Topic = topic,
                Subject = subject,
                Message = messageText,
                CreatedAt = DateTime.UtcNow
            };

            await _messages.InsertOneAsync(message);
        }
    }
}
