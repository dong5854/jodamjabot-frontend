const { test, expect } = require('@playwright/test');

test.describe('Chat Application', () => {
  test.beforeEach(async ({ page }) => {
    // 채팅 페이지로 이동
    await page.goto('/chat');
  });

  test('should display the greeting message', async ({ page }) => {
    // 초기 인사말이 포함되어 있는지 확인
    const greeting = page.locator('h1');
    await expect(greeting).toContainText('안녕하세요');
    await expect(greeting).toContainText('조직문화담당자');
  });

  test('should navigate to lucky draw form when typing "제비뽑기"', async ({ page }) => {
    const input = page.locator('textarea, input[placeholder*="메시지"]');
    
    // "제비뽑기" 입력 후 엔터
    await input.fill('제비뽑기 해줘');
    await input.press('Enter');

    // 제비뽑기 세팅 화면으로 이동했는지 확인 (URL 또는 텍스트 기반)
    await expect(page).toHaveURL(/mode=option/);
    await expect(page).toHaveURL(/theme=lucky_draw/);
    await expect(page.locator('h3')).toContainText('제비뽑기 세팅');
  });

  test('should navigate to ladder game form when typing "사다리타기"', async ({ page }) => {
    const input = page.locator('textarea, input[placeholder*="메시지"]');
    
    // "사다리타기" 입력 후 엔터
    await input.fill('사다리타기 만들어줘');
    await input.press('Enter');

    // 사다리타기 세팅 화면으로 이동했는지 확인
    await expect(page).toHaveURL(/mode=option/);
    await expect(page).toHaveURL(/theme=random/);
    await expect(page.locator('h3')).toContainText('사다리타기 방 만들기');
  });
});
