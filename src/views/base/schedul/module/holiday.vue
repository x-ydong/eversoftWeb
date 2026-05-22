<template>
  <div class="holiday">
    <div class="left_content">
      <div class="holiday-title">假期设置</div>
      <el-calendar v-model="value">
        <template slot="dateCell" slot-scope="{ data }">
          <div
            :class="data.isSelected ? 'is-selected' : 'normal'"
            @click="dateSelect(data)"
          >
            {{
              data.day
                .split('-')
                .slice(2)
                .join('-')
            }}
            {{ data.isSelected ? '✔️' : '' }}
          </div>
        </template>
      </el-calendar>
    </div>
    <div class="right_content">
      <div class="option">
        <el-button
          class="fr mr-10"
          type="primary"
          plain
          :loading="saveStatus"
          @click="saveDate"
        >保存</el-button>
        <el-button
          class="fr mr-10"
          type="success"
          plain
          @click="getLegal"
        >同步法定节假日</el-button>
        <el-button
          class="fr"
          type="warning"
          plain
          @click="clearList"
        >清空</el-button>
      </div>
      <div class="holiday_list">
        <div v-if="selectedHolidays.length === 0" class="list_info band_select">
          点击左侧选择节假日
        </div>
        <el-tag
          v-for="tag in selectedHolidays"
          :key="tag"
          type="plain"
          class="ml-10 mt-10"
          closable
          :disable-transitions="false"
          @close="handleClose(tag)"
        >
          {{ tag }}
        </el-tag>
      </div>
    </div>
  </div>
</template>
<script>
import crudDate from '@/api/base/holiday'
export default {
  name: 'Holiday',
  data() {
    return {
      value: new Date(),
      saveStatus: false,
      selectedHolidays: [],
      legalHolidays: []
    }
  },
  mounted() {
    this.queryData()
  },

  methods: {
    clearList() {
      this.selectedHolidays = []
    },

    // 获取已选定的数据
    queryData() {
      crudDate.query().then(res => {
        if (res.success) {
          this.selectedHolidays = res.data.content
        }
      })
    },

    // 保存选择的假期
    saveDate() {
      this.saveStatus = true
      crudDate.add(this.selectedHolidays).then(res => {
        if (res.success) {
          setTimeout(() => {
            this.saveStatus = false
            this.$message.success("保存成功！");
          }, 200)
        }
      })
    },

    // 获取今年法定节假日
    getLegal() {
      const params = {
        year: new Date().getFullYear()
      }
      crudDate.queryByYear(params).then(res => {
        if (res.success) {
          // 取并集
          this.selectedHolidays = Array.from(
            new Set([...this.selectedHolidays, ...res.data.content])
          )
        }
      })
    },

    handleClose(tag) {
      this.selectedHolidays.splice(this.selectedHolidays.indexOf(tag), 1)
    },

    dateSelect(data) {
      const date = data.day
        .split('-')
        .slice(0)
        .join('-')
      const rst = this.selectedHolidays.find(item => {
        return item === date
      })
      rst ? '' : this.selectedHolidays.push(date)
    }
  }
}
</script>
<style lang="scss" scoped>
.left_content {
  width: 40%;
  font-size: 12px;
  float: left;
  .holiday-title {
    font-size: 16px;
    color: #888;
    height: 50px;
    line-height: 50px;
  }
}
.right_content {
  width: 59%;
  float: right;
  .option {
    padding: 15px;
    overflow: hidden;
  }
  .holiday_list {
    margin: 0 auto;
    width: 96%;
    border: 1px solid #dfe6ec;
    border-radius: 3px;
    height: 447px;
    overflow-y: auto;
    .list_info {
      font-size: 16px;
      text-align: center;
      color: #888;
      height: 442px;
      line-height: 442px;
    }
  }
}

.is-selected {
  color: #1989fa;
}
.normal {
  width: 100%;
  height: 50px;
}
</style>
<style>
.holiday .left_content .el-calendar-table .el-calendar-day {
  padding: 8px;
  height: 66px;
}
</style>
