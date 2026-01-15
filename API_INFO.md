# 🤖 AI Grading Configuration

## Current Model

**Model:** `gpt-4o-mini`

This is OpenAI's most cost-efficient model that still provides excellent performance for text evaluation tasks.

## Pricing (as of January 2025)

- **Input:** ~$0.15 per 1M tokens
- **Output:** ~$0.60 per 1M tokens

### Cost Per Game

Estimated cost per player:
- ~1,000 tokens per level grading (prompt + response)
- 8 levels per game
- **~$0.005 per complete game playthrough**

So even with 1,000 players, you're looking at ~$5 in API costs!

## Model Characteristics

### Strengths:
- ✅ Excellent at text evaluation
- ✅ JSON output support
- ✅ Fast response times
- ✅ Very cost-effective
- ✅ Good at following grading rubrics

### Configuration:
```javascript
model: 'gpt-4o-mini',
max_tokens: 1024,
temperature: 0.7,
response_format: { type: "json_object" }
```

## Alternative Models

If you need even lower costs or want to experiment:

### Even Cheaper:
- `gpt-3.5-turbo` - Half the price, slightly less accurate
  - Change in `server/server.js` line 53

### More Accurate (Higher Cost):
- `gpt-4o` - Better reasoning, ~10x more expensive
  - Better for complex evaluation scenarios

### How to Change Models:

Edit `server/server.js` line 53:

```javascript
const completion = await openai.chat.completions.create({
  model: 'gpt-4o-mini', // Change this to your preferred model
  // ...rest of config
});
```

## Monitoring Usage

Track your API usage at:
https://platform.openai.com/usage

Set spending limits:
https://platform.openai.com/settings/organization/billing/limits

## Tips for Cost Optimization

1. **Set spending limits** in OpenAI dashboard
2. **Test with a few players** first to estimate costs
3. **Monitor token usage** in the first week
4. **Cache common responses** if you see repeated patterns (future enhancement)

## Security Notes

- Never commit your `.env` file (already in `.gitignore`)
- Rotate API keys periodically
- Set reasonable rate limits for production
- Monitor for unusual usage patterns

---

**Current setup is optimized for educational use with minimal costs!**
