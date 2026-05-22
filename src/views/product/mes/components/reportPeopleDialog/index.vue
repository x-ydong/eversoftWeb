<template>
    <el-dialog :close-on-click-modal="false" close="reportPeopleDialog" append-to-body :visible.sync="show" width="300px"
        top="10vh">
        <div slot="title" class="title">
            选择人员
        </div>
        <div>
            <el-input v-model="queryParams.blurry" placeholder="请输入搜索内容" clearable style="margin-bottom:10px;"
                @input="queryReportWorkUser" />
            <div class="peopleList">
                <div v-if="peoples.length === 0" class="note">暂无数据</div>
                <div @click="selectPeople(item)" v-for="(item, index) in peoples" :key="index"
                    :class="item.checked ? 'peoples_item activeItem' : 'peoples_item'">
                    <div>{{ item.username }}</div>
                    <i v-if="item.checked" class="el-icon-check" />
                    <i v-else />
                </div>
            </div>
            <div class="activePeople">
                <div class="list_note">
                    已选择的人员列表
                    <el-button size="mini" icon="el-icon-delete" @click="clearList">清空</el-button>
                </div>
                <div class="list_table">
                    <div class="list">
                        <div v-for="(ele, idx) in activePeoples" :key="idx" class="list-item">
                            <span>{{ idx + 1 }}.{{ ele.username }} </span>
                            <el-button type="text" plain @click="delPeople(ele)">移除</el-button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="footer">
            <el-button type="text" @click="close"> 取消 </el-button>
            <el-button type="primary" :loading="confirmLoading" @click="confirm"> 确认 </el-button>
        </div>
    </el-dialog>
</template>

<script>
import { queryReportWorkUser, saveWorkPeoples, getWorkPeoples } from "@/api/production/plan";
import { SlickList, SlickItem } from "vue-slicksort";
export default {
    components: { SlickList, SlickItem },
    data() {
        return {
            show: false,
            allPeoples: [],
            peoples: [],
            activePeoples: [],
            queryParams: {
                blurry: null,
                machId: null
            },
            confirmLoading: false
        }
    },
    methods: {
        //获取所有设备人员数据
        async queryReportWorkUser() {
            if (this.queryParams.blurry) {
                this.peoples = this.allPeoples.filter(item => {
                    return item.username.indexOf(this.queryParams.blurry) !== -1
                })
            } else {
                const res = await queryReportWorkUser(this.queryParams.machId, this.queryParams.blurry)
                if (res.success) {
                    res.data.content.forEach(item => {
                        item.checked = false
                    })
                    this.allPeoples = res.data.content
                    this.peoples = this.allPeoples
                    this.getWorkPeoples()
                }
            }
        },
        //获取设备已经设置过的到岗人员
        async getWorkPeoples() {
            const res = await getWorkPeoples(this.queryParams.machId)
            if (res.success) {
                this.activePeoples = []
                this.allPeoples.forEach(item => {
                    item.checked = false
                    res.data.content.some(el => {
                        if (item.id == el.id) {
                            item.checked = true
                            this.activePeoples.push(item)
                            return true
                        }
                    })
                })
            }
        },
        showDialog(machId) {
            this.show = true
            this.queryParams.machId = machId
            this.queryReportWorkUser()

        },
        close() {
            this.show = false
            this.queryParams = {
                blurry: null,
                machId: null
            }
            this.peoples = []
            this.activePeoples = []
        },
        async confirm() {
            //保存到岗人员
            this.confirmLoading = true
            const ids = this.activePeoples.map(item => item.id)
            const res = await saveWorkPeoples({ workPeoples: ids, id: this.queryParams.machId })
            if (res.success) {
                this.$message({
                    message: '到岗人员设置成功',
                    type: 'success',
                    duration: 800
                });
                this.confirmLoading = false
                this.show = false
                this.close()
                this.$parent.getWorkPeoples()
            } else {
                this.confirmLoading = false
            }
        },
        // 清空已选择的工艺
        clearList() {
            this.peoples.forEach(item => {
                item.checked = false
            })
            this.activePeoples = [];
        },
        //移除
        delPeople(el) {
            this.peoples.some(item => {
                if (item.id == el.id) {
                    item.checked = false
                }
            })
            this.activePeoples = this.activePeoples.filter(item => item.id !== el.id)

        },
        //添加
        selectPeople(item) {
            console.log(item, 'item');
            if (item.checked) {
                this.$message.warning("请不要重复选择！")
            } else {
                item.checked = true
                const obj = { ...item, sort: this.activePeoples.length }
                this.activePeoples.push(obj)
            }
        },
        getNewArray(newList) {
            newList.forEach((ele, index) => {
                if (ele) {
                    ele.sort = index + 1;
                }
            });
        }
    }
}
</script>

<style lang="scss" scoped>
.footer {
    padding: 20px 0 0;
    display: flex;
    justify-content: space-evenly;
}

.title {
    font-size: 18px;
    text-align: center;
}

.peopleList {
    height: 200px;
    border: 1px solid #bbd4eb;
    overflow-y: auto;

    .note {
        padding: 15px;
        text-align: center;
        color: #888;
    }

    .activeItem {
        color: #46A6FF !important;
    }

    .peoples_item {
        position: relative;
        transition: all 0.3s;
        font-size: 16px;
        height: 30px;
        line-height: 30px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-evenly;

        >div {
            width: 80px;
            text-align: left;
        }

        i {
            color: rgb(55, 142, 241);
            font-size: 16px;
            width: 16px;
        }

        &:hover {
            background: #55bae130 !important;
            color: #3f6589;
        }
    }
}

.activePeople {
    .list_note {
        color: #888;
        font-size: 12px;
        padding: 10px 0;
    }

    .list_table {
        .list {
            height: 200px;
            margin: 0 auto;
            padding: 0;
            overflow: auto;
            background-color: #f3f3f3;
            border: 1px solid #efefef;
            border-radius: 3;

            &:last-child {
                border-bottom: none;
            }

            .list-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                width: 100%;
                padding: 8px 20px;
                background-color: #fff;
                border-bottom: 1px solid #efefef;
                box-sizing: border-box;
                user-select: none;
                color: #333;
                font-weight: 400;

                &:hover {
                    background-color: #58a3f608;
                }
            }
        }
    }
}


.stylizedHelper {
    padding: 20px;
    font-size: 16px;
    height: 30px;
    line-height: 30px;
    background-color: #fff;
    border-bottom: 1px solid #efefef;
    box-sizing: border-box;
    user-select: none;
    color: #333;
    display: flex;
    align-items: center;
    justify-content: space-between;
    z-index: 999999999;
}
</style>