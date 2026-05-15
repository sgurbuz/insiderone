<script setup lang="ts" generic="Row extends Record<string, unknown>">
import { computed } from 'vue'

export type DataTableColumn<R> = {
  key: keyof R
  header: string
  align?: 'start' | 'end' | 'center'
  numeric?: boolean
  width?: string
  format?: (value: R[keyof R], row: R) => string
}

const props = withDefaults(
  defineProps<{
    columns: ReadonlyArray<DataTableColumn<Row>>
    rows: ReadonlyArray<Row>
    rowKey: keyof Row
    caption?: string
    density?: 'comfortable' | 'compact'
    striped?: boolean
    emptyMessage?: string
  }>(),
  {
    density: 'comfortable',
    striped: true,
    emptyMessage: 'No data yet.',
    caption: undefined,
  },
)

const hasRows = computed(() => props.rows.length > 0)
</script>

<template>
  <div
    class="data-table"
    :data-density="density"
    :data-striped="striped || undefined"
  >
    <table>
      <caption v-if="caption">
        {{ caption }}
      </caption>
      <thead>
        <tr>
          <th
            v-for="col in columns"
            :key="col.key"
            scope="col"
            :data-align="col.align ?? (col.numeric ? 'end' : 'start')"
            :data-numeric="col.numeric || undefined"
            :style="col.width ? { inlineSize: col.width } : undefined"
          >
            {{ col.header }}
          </th>
        </tr>
      </thead>
      <tbody v-if="hasRows">
        <tr
          v-for="row in rows"
          :key="String(row[rowKey])"
        >
          <td
            v-for="col in columns"
            :key="col.key"
            :data-align="col.align ?? (col.numeric ? 'end' : 'start')"
            :data-numeric="col.numeric || undefined"
          >
            <slot
              :name="`cell:${col.key}`"
              :row="row"
              :value="row[col.key]"
            >
              {{ col.format ? col.format(row[col.key], row) : row[col.key] }}
            </slot>
          </td>
        </tr>
      </tbody>
      <tbody v-else>
        <tr class="empty">
          <td :colspan="columns.length">
            {{ emptyMessage }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.data-table {
  inline-size: 100%;
  overflow: auto;
  border: 1px solid var(--divider);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
}

.data-table table {
  inline-size: 100%;
  border-collapse: separate;
  border-spacing: 0;
}

.data-table caption {
  text-align: start;
  padding: var(--space-3) var(--space-4);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--type-scale-md);
  color: var(--ink-primary);
  background: var(--bg-surface-raised);
  border-block-end: 1px solid var(--divider);
  caption-side: top;
}

.data-table th,
.data-table td {
  padding: var(--space-3) var(--space-4);
  text-align: start;
  vertical-align: middle;
  border-block-end: 1px solid var(--divider);
}

.data-table th {
  font-family: var(--font-body);
  font-size: var(--type-scale-xs);
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-muted);
  background: var(--bg-surface-raised);
  position: sticky;
  inset-block-start: 0;
  z-index: var(--z-raised);
}

.data-table td {
  font-size: var(--type-scale-sm);
  color: var(--ink-primary);
}

.data-table [data-align='end'] {
  text-align: end;
}

.data-table [data-align='center'] {
  text-align: center;
}

.data-table [data-numeric] {
  font-variant-numeric: tabular-nums lining-nums;
  font-feature-settings: 'tnum';
}

.data-table[data-density='compact'] th,
.data-table[data-density='compact'] td {
  padding: var(--space-2) var(--space-3);
}

.data-table[data-striped] tbody tr:nth-child(even) td {
  background: color-mix(in oklab, var(--bg-surface) 96%, var(--ink-primary));
}

.data-table tbody tr:hover td {
  background: color-mix(in oklab, var(--accent-finish) 6%, var(--bg-surface));
}

.data-table tbody tr:last-child td {
  border-block-end: 0;
}

.data-table .empty td {
  text-align: center;
  color: var(--ink-muted);
  padding-block: var(--space-6);
}
</style>
