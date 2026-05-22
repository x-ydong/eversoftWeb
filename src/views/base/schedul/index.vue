<template>
  <div class="app-container">
    <div class="top_content">
      <holidayCompoent />
    </div>

    <div class="bottom_content">
      <schedulCompoent />
    </div>
  </div>
</template>

<script>
import holidayCompoent from './module/holiday'
import schedulCompoent from './module/schedul'
export default {
  name: 'SchedulHoliday',
  components: {
    holidayCompoent,
    schedulCompoent
  }
}
</script>

<style lang="scss" scoped>
.top_content {
  overflow: hidden;

}
.bottom_content {

}

</style>
<style>

</style>
