import { expect, test } from '@playwright/test'

test.describe('demo de @conexys/form-builder', () => {
  test('forma básica: valida y envía', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Formulario básico' })).toBeVisible()

    await page.getByRole('button', { name: 'Enviar' }).click()
    await expect(page.getByText('Este campo es obligatorio').first()).toBeVisible()

    await page.getByLabel(/^Nombre/).fill('Ana')
    await page.getByLabel(/^Email/).fill('ana@example.com')
    await page.getByLabel(/Acepto los términos/).check()
    await page.getByRole('button', { name: 'Enviar' }).click()

    await expect(page.getByTestId('basic-result')).toContainText('"nombre": "Ana"')
    await expect(page.getByTestId('basic-result')).toContainText('"email": "ana@example.com"')
  })

  test('editor: añade, reordena, edita propiedades, guarda JSON y re-renderiza con validación', async ({
    page,
  }) => {
    await page.goto('/')
    await page.getByRole('tab', { name: 'Editor' }).click()

    // Empezar vacío
    await page.getByRole('button', { name: 'Limpiar' }).click()
    const canvas = page.getByTestId('cfb-canvas')
    await expect(canvas).toContainText('Arrastra un control aquí para empezar')

    // Añadir un campo de texto y editarlo
    const palette = page.getByRole('complementary', { name: 'Controles' })
    await palette.getByRole('button', { name: 'Texto', exact: true }).click()
    await expect(canvas.locator('li.cfb-field-card[data-field-id="text"]')).toBeVisible()

    await page.getByLabel('Etiqueta', { exact: true }).fill('Nombre E2E')
    await page.getByLabel('Obligatorio', { exact: true }).check()

    // Añadir una fecha y reordenarla encima del texto (arrastre con ratón)
    await palette.getByRole('button', { name: 'Fecha', exact: true }).click()
    await expect(canvas.locator('li.cfb-field-card[data-field-id="date"]')).toBeVisible()

    const handle = canvas.locator('li.cfb-field-card[data-field-id="date"] .cfb-field-card__handle')
    const targetCard = canvas.locator('li.cfb-field-card[data-field-id="text"]')
    const handleBox = await handle.boundingBox()
    const targetBox = await targetCard.boundingBox()
    expect(handleBox).not.toBeNull()
    expect(targetBox).not.toBeNull()
    if (!handleBox || !targetBox) {
      throw new Error('No se pudieron medir las tarjetas para el arrastre')
    }
    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y - 24, { steps: 4 })
    await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 3, {
      steps: 12,
    })
    await page.mouse.up()

    await expect
      .poll(async () => {
        const json = (await page.getByTestId('definition-json').textContent()) ?? '{}'
        const definition = JSON.parse(json) as { fields: { id: string }[] }
        return definition.fields.map((field) => field.id).join(',')
      })
      .toBe('date,text')

    // Guardar JSON: descarga con el formato canónico
    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Descargar JSON' }).click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toBe('formulario.json')
    const stream = await download.createReadStream()
    const chunks: Buffer[] = []
    for await (const chunk of stream) {
      chunks.push(Buffer.from(chunk))
    }
    const saved = JSON.parse(Buffer.concat(chunks).toString('utf8')) as {
      version: number
      fields: { id: string; label?: string; required?: boolean }[]
    }
    expect(saved.version).toBe(1)
    expect(saved.fields.map((field) => field.id)).toEqual(['date', 'text'])
    expect(saved.fields[1]).toMatchObject({ label: 'Nombre E2E', required: true })

    // Re-renderizar la definición editada y validar
    await page.getByRole('tab', { name: 'Render' }).click()
    await expect(page.getByLabel(/Nombre E2E/)).toBeVisible()
    await page.getByRole('button', { name: 'Crear cuenta' }).click()
    await expect(page.getByText('Este campo es obligatorio')).toBeVisible()

    await page.getByLabel(/Nombre E2E/).fill('Ana')
    await page.getByRole('button', { name: 'Crear cuenta' }).click()
    await expect(page.getByTestId('render-result')).toContainText('"text": "Ana"')
  })

  test('plantillas: carga Contacto en el editor y lo renderiza', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('tab', { name: 'Plantillas' }).click()
    await page.getByRole('button', { name: 'Usar plantilla Contacto en el editor' }).click()

    await expect(page.getByRole('tab', { name: 'Editor', selected: true })).toBeVisible()
    const canvas = page.getByTestId('cfb-canvas')
    await expect(canvas.locator('.cfb-field-card')).toHaveCount(4)
    await expect(canvas).toContainText('Mensaje')

    await page.getByRole('tab', { name: 'Render' }).click()
    await expect(page.getByLabel(/Mensaje/)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Enviar' })).toBeVisible()
  })

  test('plugins: control Valoración registrado con controlPlugin', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('tab', { name: 'Plugins' }).click()
    await expect(page.getByRole('heading', { name: 'Control personalizado: Valoración' })).toBeVisible()

    await page.getByRole('button', { name: '3 de 5' }).click()
    await page.getByRole('button', { name: 'Enviar valoración' }).click()
    await expect(page.getByTestId('plugin-result')).toContainText('"valoracion": 3')
  })
})
